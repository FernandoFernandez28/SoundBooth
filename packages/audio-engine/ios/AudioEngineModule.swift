import AVFoundation
import ExpoModulesCore
import Foundation
import MachO  // for mach_timebase_info / mach_absolute_time (works without explicit import in many setups)
import os.log

private let log = Logger(subsystem: "AudioEngineModule", category: "AudioEngine")

// Options passed from JS to startRecording(...)
private struct StartRecordingOptions: Record {
  @Field var intervalMs: Double?
  @Field var meteringEnabled: Bool?
}

public class AudioEngineModule: Module {
  private var recorder: AVAudioRecorder?
  private var player: AVAudioPlayer?
  private var recordingId: String?
  private var statusTimer: Timer?

  // --- Mixed playback state ---
  private let mixQueue = DispatchQueue(label: "AudioEngineModule.mixQueue")
  private var mixEngine: AVAudioEngine?
  private var mixNodes: [AVAudioPlayerNode] = []
  private var mixPendingCompletions: Int = 0
  private var mixIsPlaying: Bool = false

  private var playerNodesByUri: [String: AVAudioPlayerNode] = [:]
  private var paramsByUri: [String: (gain: Float, pan: Float)] = [:]

  private let audioStateQueue = DispatchQueue(label: "AudioEngineModule.audioStateQueue")

  private var currentAuditionUri: String?


  private func recordingsDirURL() throws -> URL {
  FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
}

private func isInsideRecordingsDir(_ url: URL) throws -> Bool {
  let dir = try recordingsDirURL().resolvingSymlinksInPath()
  let file = url.resolvingSymlinksInPath()
  return file.path.hasPrefix(dir.path + "/")
}



  private func emitLog(_ message: String) {
    sendEvent("onLog", ["message": message])
  }

  private func emitStatus(
    recordingId: String,
    canRecord: Bool,
    isRecording: Bool,
    isDoneRecording: Bool,
    durationMillis: Int,
    meteringDb: Double?
  ) {
    var payload: [String: Any] = [
      "recordingId": recordingId,
      "canRecord": canRecord,
      "isRecording": isRecording,
      "isDoneRecording": isDoneRecording,
      "durationMillis": durationMillis,
    ]
    payload["meteringDb"] = meteringDb as Any
    sendEvent("onRecordingStatus", payload)
  }

  private func stopStatusTimer() {
    statusTimer?.invalidate()
    statusTimer = nil
  }

  // MARK: - Mixed playback helpers

  private func stopMixedLocked(reason: String) {
    if !mixIsPlaying && mixEngine == nil && mixNodes.isEmpty {
      return
    }

    log.info("stopMixed: \(reason, privacy: .public)")

    for node in mixNodes {
      node.stop()
    }
    mixNodes.removeAll()

    mixPendingCompletions = 0
    mixIsPlaying = false

    mixEngine?.stop()
    mixEngine?.reset()
    mixEngine = nil
  }

  private func uriToURL(_ uri: String) -> URL? {
    // expo-file-system usually yields file:// URIs
    if uri.hasPrefix("file://") {
      return URL(string: uri)
    }
    // fallback: treat as path
    return URL(fileURLWithPath: uri)
  }

  private func hostTimeNowPlus(seconds: Double) -> UInt64 {
    var info = mach_timebase_info_data_t()
    mach_timebase_info(&info)

    let now = mach_absolute_time()
    let nanos = seconds * 1_000_000_000.0
    let delta = UInt64(nanos * Double(info.denom) / Double(info.numer))
    return now + delta
  }

  private func playMixedInternal(uris: [String]) throws {
    if uris.isEmpty { return }

    // Stop any existing mixed playback state first
    stopMixedLocked(reason: "playMixed restarting")

    // Set session for playback (recording uses playAndRecord already; playback only is fine here)
    let session = AVAudioSession.sharedInstance()
    do {
      try session.setCategory(.playback, mode: .default, options: [])
      try session.setActive(true)
    } catch {
      emitLog("AVAudioSession setup failed for playMixed: \(error.localizedDescription)")
      throw error
    }

    let engine = AVAudioEngine()
    mixEngine = engine
    mixNodes.removeAll()

    // Build nodes + files
    var files: [AVAudioFile] = []
    files.reserveCapacity(uris.count)

    for uri in uris {
      guard let url = uriToURL(uri) else {
        emitLog("playMixed invalid uri=\(uri)")
        throw NSError(
          domain: "AudioEngine", code: 30,
          userInfo: [NSLocalizedDescriptionKey: "Invalid uri: \(uri)"])
      }

      let file = try AVAudioFile(forReading: url)
      files.append(file)

      let node = AVAudioPlayerNode()

      audioStateQueue.sync {
        playerNodesByUri[uri] = node

        // apply stored params if user pressed buttons before playback started
        if let p = paramsByUri[uri] {
          node.volume = p.gain
          node.pan = p.pan
        } else {
          node.volume = 1.0
          node.pan = 0.0
        }
      }

      engine.attach(node)

      // Connect each node into the main mixer.
      // Using file.processingFormat is usually fine; the engine will convert as needed.
      engine.connect(node, to: engine.mainMixerNode, format: file.processingFormat)

      mixNodes.append(node)
    }

    do {
      try engine.start()
    } catch {
      emitLog("AVAudioEngine start failed for playMixed: \(error.localizedDescription)")
      throw error
    }

    // Schedule all nodes at the same start time, slightly in the future for alignment.
    let startHostTime = hostTimeNowPlus(seconds: 0.12)
    let startTime = AVAudioTime(hostTime: startHostTime)

    mixPendingCompletions = mixNodes.count
    mixIsPlaying = true

    for (idx, node) in mixNodes.enumerated() {
      let file = files[idx]
      node.scheduleFile(file, at: startTime) { [weak self] in
        guard let self else { return }
        self.mixQueue.async {
          self.mixPendingCompletions -= 1
          if self.mixPendingCompletions <= 0 {
            self.stopMixedLocked(reason: "finished")
            DispatchQueue.main.async {
              self.emitLog("playMixed finished")
            }
          }
        }
      }
    }

    for node in mixNodes {
      node.play(at: startTime)
    }

    emitLog("playMixed started count=\(uris.count)")
  }

  // MARK: - Expo Module Definition

  public func definition() -> ModuleDefinition {
    Name("AudioEngine")

    // Keep onChange if you want; not required for the new API.
    Events("onChange", "onLog", "onRecordingStatus")

    // --- Permissions ---
    AsyncFunction("requestMicPermissions") { () async -> String in
      // iOS permission prompt only shows the first time.
      let granted = await withCheckedContinuation { (cont: CheckedContinuation<Bool, Never>) in
        AVAudioSession.sharedInstance().requestRecordPermission { ok in
          cont.resume(returning: ok)
        }
      }
      let status = granted ? "granted" : "denied"
      log.info("requestMicPermissions -> \(status, privacy: .public)")
      self.emitLog("mic permission: \(status)")
      return status
    }

    // --- Recording ---
    AsyncFunction("startRecording") {
      (options: StartRecordingOptions?) async throws -> [String: Any] in
      let intervalMs = options?.intervalMs ?? 100
      let meteringEnabled = options?.meteringEnabled ?? true

      if self.recorder != nil {
        self.emitLog("startRecording called while recorder exists; stopping previous recorder")
        self.recorder?.stop()
        self.recorder = nil
        self.stopStatusTimer()
      }

      let session = AVAudioSession.sharedInstance()
      do {
        try session.setCategory(
          .playAndRecord, mode: .default, options: [.defaultToSpeaker, .allowBluetoothHFP]
        )
        try session.setActive(true)
      } catch {
        self.emitLog("AVAudioSession setup failed: \(error.localizedDescription)")
        throw error
      }

      let id = UUID().uuidString
      self.recordingId = id

      let filename = "recording-\(id).m4a"

      let docs = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
      let url = docs.appendingPathComponent(filename)

      let settings: [String: Any] = [
        AVFormatIDKey: Int(kAudioFormatMPEG4AAC),
        AVSampleRateKey: 44100,
        AVNumberOfChannelsKey: 1,
        AVEncoderAudioQualityKey: AVAudioQuality.high.rawValue,
      ]

      do {
        let rec = try AVAudioRecorder(url: url, settings: settings)
        rec.isMeteringEnabled = meteringEnabled
        rec.prepareToRecord()

        if rec.record() == false {
          self.emitLog("AVAudioRecorder.record() returned false")
          throw NSError(
            domain: "AudioEngine", code: 1,
            userInfo: [NSLocalizedDescriptionKey: "Failed to start recording"]
          )
        }

        self.recorder = rec
        self.emitLog("recording started id=\(id) uri=\(url.absoluteString)")

        DispatchQueue.main.async { [weak self] in
          guard let self else { return }
          self.stopStatusTimer()

          self.statusTimer = Timer.scheduledTimer(
            withTimeInterval: intervalMs / 1000.0, repeats: true
          ) { [weak self] _ in
            guard let self else { return }
            guard let recorder = self.recorder, let rid = self.recordingId else { return }

            recorder.updateMeters()

            let durationMs = Int(recorder.currentTime * 1000.0)

            let db: Double?
            if meteringEnabled {
              db = Double(recorder.averagePower(forChannel: 0))
            } else {
              db = nil
            }

            self.emitStatus(
              recordingId: rid,
              canRecord: true,
              isRecording: recorder.isRecording,
              isDoneRecording: false,
              durationMillis: durationMs,
              meteringDb: db
            )
          }
        }

        return ["recordingId": id]
      } catch {
        self.emitLog("startRecording failed: \(error.localizedDescription)")
        throw error
      }
    }

    AsyncFunction("stopRecording") { (id: String) async throws -> [String: Any] in
      guard let recorder = self.recorder, let rid = self.recordingId, rid == id else {
        self.emitLog("stopRecording called with unknown id=\(id)")
        throw NSError(
          domain: "AudioEngine", code: 2,
          userInfo: [NSLocalizedDescriptionKey: "No active recording for id \(id)"]
        )
      }

      self.stopStatusTimer()
      recorder.stop()

      let durationMs = Int(recorder.currentTime * 1000.0)
      let uri = recorder.url.absoluteString

      self.emitLog("recording stopped id=\(id) durationMs=\(durationMs) uri=\(uri)")

      self.emitStatus(
        recordingId: id,
        canRecord: true,
        isRecording: false,
        isDoneRecording: true,
        durationMillis: durationMs,
        meteringDb: nil
      )

      self.recorder = nil
      self.recordingId = nil

      return ["uri": uri, "durationMillis": durationMs]
    }

    // --- Playback (single-clip audition) ---
    AsyncFunction("playUri") { (uri: String) async throws in
      // Stop mixed playback if active (single-clip audition should take precedence)
      self.mixQueue.sync {
        self.stopMixedLocked(reason: "playUri interrupt")
      }

      self.player?.stop()
      self.player = nil

      guard let url = self.uriToURL(uri) else {
        self.emitLog("playUri invalid uri=\(uri)")
        throw NSError(
          domain: "AudioEngine", code: 3,
          userInfo: [NSLocalizedDescriptionKey: "Invalid uri: \(uri)"]
        )
      }

      let (gain, pan): (Float, Float) = self.audioStateQueue.sync {
        self.currentAuditionUri = uri
        return self.paramsByUri[uri] ?? (gain: 1.0, pan: 0.0)
      }

      let session = AVAudioSession.sharedInstance()
        do {
          try session.setCategory(.playback, mode: .default, options: [])
          try session.setActive(true)
        } catch {
          self.emitLog("AVAudioSession setup failed for playUri: \(error.localizedDescription)")
        }


      do {
        let p = try AVAudioPlayer(contentsOf: url)

        p.volume = gain
        p.pan = pan

        p.prepareToPlay()
        p.play()
        self.player = p
        self.emitLog("playUri started uri=\(uri) gain=\(gain) pan=\(pan)")
      } catch {
        self.emitLog("playUri failed: \(error.localizedDescription)")
        throw error
      }
    }

    AsyncFunction("listRecordings") { () async throws -> [String: Any] in
  let dir = try self.recordingsDirURL()
  let files = try FileManager.default.contentsOfDirectory(
    at: dir,
    includingPropertiesForKeys: [.isRegularFileKey],
    options: [.skipsHiddenFiles]
  )

  let uris = files
    .filter { $0.lastPathComponent.hasPrefix("recording-") && $0.pathExtension == "m4a" }
    .map { $0.absoluteString }
    .sorted()

  return ["uris": uris]
}

AsyncFunction("deleteUri") { (uri: String) async throws -> [String: Any] in
  guard let url = self.uriToURL(uri) else {
    throw NSError(domain: "AudioEngine", code: 40,
      userInfo: [NSLocalizedDescriptionKey: "Invalid uri: \(uri)"])
  }

  if try !self.isInsideRecordingsDir(url) {
    self.emitLog("deleteUri blocked (outside recordings dir): \(uri)")
    throw NSError(domain: "AudioEngine", code: 41,
      userInfo: [NSLocalizedDescriptionKey: "Refusing to delete outside recordings dir"])
  }

  var ok = false
  do {
    try FileManager.default.removeItem(at: url)
    ok = true
  } catch {
    ok = false
  }

  self.emitLog("deleteUri uri=\(uri) ok=\(ok)")
  return ["ok": ok]
}


    // --- Playback (mixed: NEW) ---
    AsyncFunction("playMixed") { (uris: [String]) async throws in
      // Stop audition player if active
      self.player?.stop()
      self.player = nil

      // Start mixed playback on a serial queue
      try self.mixQueue.sync {
        try self.playMixedInternal(uris: uris)
      }
    }

    // --- Stop playback (single + mixed) ---
    AsyncFunction("stopPlayback") { () async in
      self.player?.stop()
      self.player = nil

      self.mixQueue.sync {
        self.stopMixedLocked(reason: "stopPlayback called")
      }

      self.emitLog("stopPlayback")
    }

  // --- Change the Gain or Pan of track --- //
    Function("setTrackParams") { (uri: String, gain: Double, pan: Double) in
      let g = max(0.0, min(2.0, gain))       // clamp gain
      let p = max(-1.0, min(1.0, pan))      // clamp pan

      self.audioStateQueue.sync {
        // store desired params no matter what
        self.paramsByUri[uri] = (Float(g), Float(p))

        // if node exists right now, apply immediately
        if let node = self.playerNodesByUri[uri] {
          node.volume = Float(g)
          node.pan = Float(p)
        }

        if let currentUri = self.currentAuditionUri, currentUri == uri, let player = self.player {
          player.volume = Float(g)
          player.pan = Float(p)
        }
      }
    }

  }
}
