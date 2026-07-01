package expo.modules.audioengine

import android.Manifest
import android.content.pm.PackageManager
import android.media.MediaPlayer
import android.media.MediaRecorder
import android.net.Uri
import android.os.Handler
import android.os.Looper
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import java.io.File
import java.util.UUID
import kotlin.math.min
import kotlin.math.max

private const val REQ_RECORD_AUDIO = 44001

// Options passed from JS to startRecording(...)
private class StartRecordingOptions : Record {
  @Field val intervalMs: Double? = null
  @Field val meteringEnabled: Boolean? = null
}

class AudioEngineModule : Module() {

  // --- Recording state ---
  private var recorder: MediaRecorder? = null
  private var recordingId: String? = null
  private var recordingFile: File? = null
  private var recordingStartedAtMs: Long = 0L

  private val mainHandler = Handler(Looper.getMainLooper())
  private var statusTick: Runnable? = null

  // --- Audition playback state ---
  private var auditionPlayer: MediaPlayer? = null
  private var currentAuditionUri: String? = null

  // --- Mixed playback state (platform mixer: multiple MediaPlayers) ---
  private val mixLock = Any()
  private var mixRunId: Long = 0L
  private val mixPlayers = mutableMapOf<String, MediaPlayer>()

  // --- Params (gain/pan) ---
  // gain: 0..2 (UI choice), pan: -1..1
  private val paramsByUri = mutableMapOf<String, Pair<Float, Float>>() // gain, pan

  // ------------------------------------------------------------
  // Helpers: events/logging
  // ------------------------------------------------------------

  private fun emitLog(message: String) {
    sendEvent("onLog", mapOf("message" to message))
  }

  private fun emitStatus(
    recordingId: String,
    canRecord: Boolean,
    isRecording: Boolean,
    isDoneRecording: Boolean,
    durationMillis: Int,
    meteringDb: Double?
  ) {
    // IMPORTANT: Any? so nulls are allowed
    val payload: MutableMap<String, Any?> = mutableMapOf(
      "recordingId" to recordingId,
      "canRecord" to canRecord,
      "isRecording" to isRecording,
      "isDoneRecording" to isDoneRecording,
      "durationMillis" to durationMillis,
      "meteringDb" to meteringDb
    )
    sendEvent("onRecordingStatus", payload)
  }

  private fun stopStatusTicker() {
    statusTick?.let { mainHandler.removeCallbacks(it) }
    statusTick = null
  }

  private fun recordingsDir(): File {
  val ctx = appContext.reactContext ?: throw IllegalStateException("No React context")
  return ctx.filesDir // persistent internal storage
}

private fun isInsideDir(file: File, dir: File): Boolean {
  val filePath = file.canonicalPath
  val dirPath = dir.canonicalPath
  return filePath.startsWith(dirPath + File.separator)
}

  // ------------------------------------------------------------
  // Helpers: permissions
  // ------------------------------------------------------------

  private fun hasMicPermission(): Boolean {
    val ctx = appContext.reactContext ?: return false
    return ContextCompat.checkSelfPermission(ctx, Manifest.permission.RECORD_AUDIO) ==
      PackageManager.PERMISSION_GRANTED
  }

  private fun requestMicPermissionAsync(): String {
    if (hasMicPermission()) return "granted"

    val activity = appContext.activityProvider?.currentActivity
    if (activity == null) {
      // No activity available (rare); caller can try again.
      emitLog("mic permission: requested but no Activity available")
      return "denied"
    }

    ActivityCompat.requestPermissions(
      activity,
      arrayOf(Manifest.permission.RECORD_AUDIO),
      REQ_RECORD_AUDIO
    )

    // We can’t await the callback cleanly here in a POC without wiring an Activity result listener.
    // So: prompt happens, caller calls again.
    emitLog("mic permission: requested (call again to check)")
    return "denied"
  }

  // ------------------------------------------------------------
  // Helpers: gain/pan -> L/R
  // ------------------------------------------------------------

  private fun gainPanToLR(gain: Float, pan: Float): Pair<Float, Float> {
    // MediaPlayer volume is 0..1. Clamp gain into 0..1 when applying to volume.
    // We still store gain up to 2.0 for future engines, but application is clamped.
    val g = gain.coerceIn(0f, 2f)
    val p = pan.coerceIn(-1f, 1f)

    // Simple linear pan:
    // pan -1 => full left, +1 => full right
    val leftMul = if (p <= 0f) 1f else (1f - p)
    val rightMul = if (p >= 0f) 1f else (1f + p)

    val l = (g * leftMul).coerceIn(0f, 1f)
    val r = (g * rightMul).coerceIn(0f, 1f)
    return Pair(l, r)
  }

  // ------------------------------------------------------------
  // Helpers: stop playback
  // ------------------------------------------------------------

  private fun stopMixedInternal(reason: String) {
    emitLog("stopMixedInternal: $reason")
    mixRunId += 1 // invalidate callbacks
    mixPlayers.values.forEach { mp ->
      try { mp.stop() } catch (_: Throwable) {}
      try { mp.release() } catch (_: Throwable) {}
    }
    mixPlayers.clear()
  }

  private fun stopPlaybackInternal(reason: String) {
    // Stop audition
    try { auditionPlayer?.stop() } catch (_: Throwable) {}
    try { auditionPlayer?.release() } catch (_: Throwable) {}
    auditionPlayer = null
    currentAuditionUri = null

    // Stop mixed
    synchronized(mixLock) {
      stopMixedInternal(reason)
    }
  }

  // ------------------------------------------------------------
  // Helpers: stop recording
  // ------------------------------------------------------------

  private fun stopRecordingInternal(reason: String): Pair<String, Int> {
    emitLog("stopRecordingInternal: $reason")

    val id = recordingId ?: throw IllegalStateException("No active recording id")
    val file = recordingFile ?: throw IllegalStateException("No active recording file")

    stopStatusTicker()

    val r = recorder
    recorder = null

    try { r?.stop() } catch (_: Throwable) {}
    try { r?.release() } catch (_: Throwable) {}

    val durationMs = ((System.currentTimeMillis() - recordingStartedAtMs).toInt()).coerceAtLeast(0)
    val uri = Uri.fromFile(file).toString()

    emitLog("recording stopped id=$id durationMs=$durationMs uri=$uri")

    emitStatus(
      recordingId = id,
      canRecord = true,
      isRecording = false,
      isDoneRecording = true,
      durationMillis = durationMs,
      meteringDb = null
    )

    recordingId = null
    recordingFile = null
    recordingStartedAtMs = 0L

    return Pair(uri, durationMs)
  }

  // ------------------------------------------------------------
  // Expo module definition
  // ------------------------------------------------------------

  override fun definition() = ModuleDefinition {
    Name("AudioEngine")
    Events("onLog", "onRecordingStatus")

    // --- Permissions ---
    AsyncFunction("requestMicPermissions") {
      val status = requestMicPermissionAsync()
      emitLog("mic permission: $status")
      status
    }

    // --- Recording ---
    AsyncFunction("startRecording") { options: StartRecordingOptions? ->
      if (recorder != null) {
        // Stop any previous recorder
        try { stopRecordingInternal("startRecording restarting") } catch (_: Throwable) {}
      }

      if (!hasMicPermission()) {
        emitLog("startRecording: missing mic permission")
        throw IllegalStateException("Microphone permission not granted")
      }

      val ctx = appContext.reactContext ?: throw IllegalStateException("No React context")

      val intervalMs = (options?.intervalMs ?: 100.0).toLong().coerceAtLeast(20L)

      val id = UUID.randomUUID().toString()
      val outFile = File(ctx.filesDir, "recording-$id.m4a")

      // MediaRecorder -> AAC in M4A
      val mr = MediaRecorder().apply {
        setAudioSource(MediaRecorder.AudioSource.MIC)
        setOutputFormat(MediaRecorder.OutputFormat.MPEG_4)
        setAudioEncoder(MediaRecorder.AudioEncoder.AAC)
        // keep sensible defaults; you can tune later
        setAudioSamplingRate(44100)
        setAudioEncodingBitRate(128_000)
        setAudioChannels(1)
        setOutputFile(outFile.absolutePath)
      }

      try {
        mr.prepare()
        mr.start()
      } catch (e: Throwable) {
        try { mr.release() } catch (_: Throwable) {}
        emitLog("startRecording failed: ${e.message}")
        throw e
      }

      recorder = mr
      recordingId = id
      recordingFile = outFile
      recordingStartedAtMs = System.currentTimeMillis()

      val uri = Uri.fromFile(outFile).toString()
      emitLog("recording started id=$id uri=$uri")

      // Emit status periodically (duration only; metering not available with MediaRecorder)
      stopStatusTicker()
      statusTick = object : Runnable {
      override fun run() {
      val rid = recordingId ?: return
      val dur = (System.currentTimeMillis() - recordingStartedAtMs).toInt().coerceAtLeast(0)

      val mr = recorder
      val meteringDb: Double? = if (mr != null) {
        val amp = mr.maxAmplitude
         if (amp > 0) 20.0 * Math.log10(amp.toDouble() / 32767.0) else -160.0
       } else null

    emitStatus(
      recordingId = rid,
      canRecord = true,
      isRecording = true,
      isDoneRecording = false,
      durationMillis = dur,
      meteringDb = meteringDb
    )

    mainHandler.postDelayed(this, intervalMs)
  }
}
      mainHandler.post(statusTick!!)

      mapOf("recordingId" to id)
    }

    AsyncFunction("stopRecording") { id: String ->
      val rid = recordingId
      if (rid == null || rid != id) {
        emitLog("stopRecording called with unknown id=$id")
        throw IllegalStateException("No active recording for id $id")
      }

      val (uri, durationMs) = stopRecordingInternal("stopRecording")
      mapOf("uri" to uri, "durationMillis" to durationMs)
    }


    AsyncFunction("listRecordings") {
  val dir = recordingsDir()
  val files = dir.listFiles() ?: emptyArray()

  val uris = files
    .filter { it.isFile && it.name.startsWith("recording-") && it.name.endsWith(".m4a") }
    .sortedBy { it.name } // or lastModified if you prefer
    .map { Uri.fromFile(it).toString() }

  mapOf("uris" to uris)
}

AsyncFunction("deleteUri") { uri: String ->
  val dir = recordingsDir()
  val parsed = Uri.parse(uri)

  // Only support file:// URIs
  val path = parsed.path ?: throw IllegalArgumentException("Invalid uri: $uri")
  val f = File(path)

  // Safety: only delete files inside our recordings dir
  if (!isInsideDir(f, dir)) {
    emitLog("deleteUri blocked (outside recordings dir): $uri")
    throw IllegalArgumentException("Refusing to delete outside recordings dir")
  }

  val ok = try { f.delete() } catch (_: Throwable) { false }
  emitLog("deleteUri uri=$uri ok=$ok")
  mapOf("ok" to ok)
}


    // --- Playback: single-clip audition ---
    AsyncFunction("playUri") { uri: String ->
      stopPlaybackInternal("playUri interrupt")

      val ctx = appContext.reactContext ?: throw IllegalStateException("No React context")
      val mp = MediaPlayer()

      val (gain, pan) = synchronized(mixLock) {
        currentAuditionUri = uri
        paramsByUri[uri] ?: Pair(1f, 0f)
      }
      val (l, r) = gainPanToLR(gain, pan)

      try {
        mp.setDataSource(ctx, Uri.parse(uri))
        mp.setOnCompletionListener { done ->
          try { done.release() } catch (_: Throwable) {}
          synchronized(mixLock) {
            if (currentAuditionUri == uri) currentAuditionUri = null
          }
        }
        mp.prepare()
        mp.setVolume(l, r)
        mp.start()
      } catch (e: Throwable) {
        try { mp.release() } catch (_: Throwable) {}
        emitLog("playUri failed: ${e.message}")
        throw e
      }

      auditionPlayer = mp
      emitLog("playUri started uri=$uri gain=$gain pan=$pan")
    }

    // --- Playback: mixed (platform mixer) ---
    AsyncFunction("playMixed") { uris: List<String> ->
      if (uris.isEmpty()) return@AsyncFunction

      stopPlaybackInternal("playMixed interrupt")

      val ctx = appContext.reactContext ?: throw IllegalStateException("No React context")

      val runId: Long
      synchronized(mixLock) {
        mixRunId += 1
        runId = mixRunId
      }

      var remaining = uris.size

      // Build & prepare all players first
      val prepared = mutableListOf<Pair<String, MediaPlayer>>()

      try {
        for (uri in uris) {
          val mp = MediaPlayer()

          val (gain, pan) = synchronized(mixLock) { paramsByUri[uri] ?: Pair(1f, 0f) }
          val (l, r) = gainPanToLR(gain, pan)

          mp.setDataSource(ctx, Uri.parse(uri))
          mp.setVolume(l, r)

          mp.setOnCompletionListener { done ->
            // stale callback guard
            val shouldFinish: Boolean
            synchronized(mixLock) {
              if (mixRunId != runId) {
                try { done.release() } catch (_: Throwable) {}
                return@setOnCompletionListener
              }
              mixPlayers.remove(uri)
              remaining -= 1
              shouldFinish = remaining <= 0
            }

            try { done.release() } catch (_: Throwable) {}

            if (shouldFinish) {
              emitLog("playMixed finished")
              synchronized(mixLock) {
                // Clean up any stragglers
                stopMixedInternal("finished")
              }
            }
          }

          mp.prepare()
          prepared.add(Pair(uri, mp))
        }

        // Store players (so setTrackParams can update them live)
        synchronized(mixLock) {
          if (mixRunId != runId) {
            // someone stopped while preparing
            prepared.forEach { (_, mp) -> try { mp.release() } catch (_: Throwable) {} }
            return@AsyncFunction
          }
          prepared.forEach { (uri, mp) -> mixPlayers[uri] = mp }
        }

        // Start as close together as possible
        synchronized(mixLock) {
          mixPlayers.values.forEach { it.start() }
        }

        emitLog("playMixed started count=${uris.size}")
      } catch (e: Throwable) {
        // Cleanup
        synchronized(mixLock) {
          prepared.forEach { (_, mp) ->
            try { mp.stop() } catch (_: Throwable) {}
            try { mp.release() } catch (_: Throwable) {}
          }
          stopMixedInternal("error")
        }
        emitLog("playMixed failed: ${e.message}")
        throw e
      }
    }

    // --- Stop playback (audition + mixed) ---
    AsyncFunction("stopPlayback") {
      stopPlaybackInternal("stopPlayback")
      emitLog("stopPlayback")
    }

    // --- Per-track gain/pan ---
    AsyncFunction("setTrackParams") { uri: String, gain: Double, pan: Double ->
      val g = gain.toFloat().coerceIn(0f, 2f)
      val p = pan.toFloat().coerceIn(-1f, 1f)

      val (l, r) = gainPanToLR(g, p)

      synchronized(mixLock) {
        paramsByUri[uri] = Pair(g, p)

        // Apply live to mixed players if present
        mixPlayers[uri]?.setVolume(l, r)

        // Apply live to audition if it matches
        if (currentAuditionUri == uri) {
          auditionPlayer?.setVolume(l, r)
        }
      }
    }
  }
}
