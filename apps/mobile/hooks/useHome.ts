import { RecordingItem, useRecordingsStore } from "@/store/recordingsStore";
import { useAudioEngine } from "@/context/AudioEngineContext";
import { SocketContext } from "@/context/SocketContext";
import { sendRecording } from "@/utils/sendAPI";
import { useContext, useEffect, useMemo, useRef } from "react";
import { Animated, Platform } from "react-native";

function getDurationFormatted(milliseconds: number): string {
  const totalSeconds = Math.round(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export default function useHome() {
  const audioEngine = useAudioEngine();
  const recordingId = useRecordingsStore((s) => s.recordingId);
  const recordings = useRecordingsStore((s) => s.recordings);
  const selected = useRecordingsStore((s) => s.selected);
  const trackParams = useRecordingsStore((s) => s.trackParams);

  const currentWaveform = useRecordingsStore((s) => s.currentWaveform);

  const setRecordingId = useRecordingsStore((s) => s.setRecordingId);
  const resetCurrentWaveform = useRecordingsStore(
    (s) => s.resetCurrentWaveform
  );
  const appendRecording = useRecordingsStore((s) => s.appendRecording);
  const toggleSelected = useRecordingsStore((s) => s.toggleSelected);
  const clearRecordings = useRecordingsStore((s) => s.clearRecordings);

  const getParams = useRecordingsStore((s) => s.getParams);
  const nudgeTrack = useRecordingsStore((s) => s.nudgeTrack);

  const isPlayingSelection = useRecordingsStore((s) => s.isPlayingSelection);
  const setIsPlayingSelection = useRecordingsStore(
    (s) => s.setIsPlayingSelection
  );
  const appendLog = useRecordingsStore((s) => s.appendLog);

  const socketManager = useContext(SocketContext);

  const selectedUris = useMemo(() => {
    return recordings.filter((r) => !!selected[r.file]).map((r) => r.file);
  }, [recordings, selected]);

  // init engine listeners once
  useEffect(() => {
    const cleanup = useRecordingsStore.getState().initEngineListeners();
    return cleanup;
  }, []);

  // Local animated value (do NOT persist)
  const liveWaveformHeight = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(liveWaveformHeight, {
      toValue: recordingId ? 90 : 0,
      duration: 220,
      useNativeDriver: false,
    }).start();
  }, [recordingId, liveWaveformHeight]);

  async function startRecording(): Promise<void> {
    try {
      console.log("Requesting mic permissions...");
      appendLog("[home] requesting mic permissions");
      const status = await audioEngine.requestMicPermissions();
      console.log("Permission status:", status);
      appendLog(`[home] mic permission: ${status}`);

      if (status !== "granted") {
        alert("Microphone permission is required to record audio.");
        return;
      }

      console.log("Starting recording...");
      appendLog("[home] start recording");
      resetCurrentWaveform();

      const { recordingId } = await audioEngine.startRecording({
        meteringEnabled: true,
        intervalMs: 100,
      });

      console.log("Recording started, id:", recordingId);
      appendLog(`[home] recording started: ${recordingId}`);
      setRecordingId(recordingId);
    } catch (err) {
      console.error("Failed to start recording:", err);
      appendLog(`[home] start recording failed: ${String(err)}`);
    }
  }

  async function stopRecording(): Promise<void> {
    if (!recordingId) return;
    if (!socketManager) {
      throw new Error("SocketContext is not available");
    }

    try {
      console.log("Stopping recording...");
      appendLog("[home] stop recording");
      const result = await audioEngine.stopRecording(recordingId);
      console.log("Recording stopped, URI:", result.uri);

      const newRecording: RecordingItem = {
        duration: getDurationFormatted(result.durationMillis),
        file: result.uri,
        waveform: currentWaveform,
      };

      appendRecording(newRecording);

      // Default new clip to selected
      toggleSelected(result.uri);

      setRecordingId(null);
      resetCurrentWaveform();

      const backendBase =
        socketManager.serverURL ??
        (Platform.OS === "android"
          ? "http://10.0.2.2:3001"
          : "http://172.16.5.113:3001");

      const roomCode = socketManager.roomId;
      // const durationSec = Math.round(result.durationMillis / 1000);
      // const title = `Clip ${recordings.length + 1}`;
      // const ownerName = Platform.OS === "android" ? "android" : "iphone";
      // const isMuted = false;

      const upload = await sendRecording({
        backendBase,
        uri: result.uri,
        roomCode,
        durationSec: Math.round(result.durationMillis / 1000),
        title: `Clip ${recordings.length + 1}`,
        ownerName: Platform.OS === "android" ? "Nathan" : "Fernando",
        isMuted: false,
        waveform: currentWaveform,
      });

      console.log("Upload to:", roomCode);
      console.log("Upload status:", upload.status);
      console.log("Upload response:", upload.body);
      appendLog(`[home] recording uploaded (status ${upload.status})`);
    } catch (err) {
      console.error("Failed to stop recording:", err);
      appendLog(`[home] stop recording failed: ${String(err)}`);
    }
  }

  async function playSelected(): Promise<void> {
    if (selectedUris.length === 0) return;
    try {
      setIsPlayingSelection(true);
      appendLog(`[home] play selected (${selectedUris.length} tracks)`);
      await audioEngine.playMixed(selectedUris);
    } catch (err) {
      console.error("playMixed failed:", err);
      setIsPlayingSelection(false);
      appendLog(`[home] play selected failed: ${String(err)}`);
    }
  }

  async function stopSelected(): Promise<void> {
    try {
      appendLog("[home] stop playback");
      await audioEngine.stopPlayback();
    } finally {
      setIsPlayingSelection(false);
    }
  }

  const liveWaveformOpacity = liveWaveformHeight.interpolate({
    inputRange: [0, 90],
    outputRange: [0, 1],
  });
  const liveWaveformMargin = liveWaveformHeight.interpolate({
    inputRange: [0, 90],
    outputRange: [0, 12],
  });

  return {
    selectedUris,
    recordings,
    isPlayingSelection,
    stopSelected,
    playSelected,
    clearRecordings,
    getParams,
    toggleSelected,
    selected,
    nudgeTrack,
    recordingId,
    stopRecording,
    startRecording,
    liveWaveformHeight,
    liveWaveformOpacity,
    liveWaveformMargin,
    currentWaveform,
    trackParams,
  };
}
