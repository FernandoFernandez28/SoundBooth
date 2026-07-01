// apps/mobile/app/(tabs)/audio-engine-debug.tsx (or wherever you want it)
import { ParallaxScrollView } from "@/components/ParallaxScrollView";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useAudioEngine } from "@/context/AudioEngineContext";
import { Colors } from "@/constants/theme";
import { useRecordingsStore } from "@/store/recordingsStore";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Image, ScrollView, StyleSheet } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

function formatDuration(ms: number) {
  const totalSeconds = Math.round(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export default function AudioEngineDebugScreen() {
  const audioEngine = useAudioEngine();
  const [perm, setPerm] = useState<"unknown" | "granted" | "denied">("unknown");

  // ---- Global Zustand state (same as the rest of the app) ----
  const recordingId = useRecordingsStore((s) => s.recordingId);
  const recordings = useRecordingsStore((s) => s.recordings);
  const currentWaveform = useRecordingsStore((s) => s.currentWaveform);
  const logs = useRecordingsStore((s) => s.logs);

  const setRecordingId = useRecordingsStore((s) => s.setRecordingId);
  const appendRecording = useRecordingsStore((s) => s.appendRecording);
  const resetCurrentWaveform = useRecordingsStore(
    (s) => s.resetCurrentWaveform
  );
  const appendLog = useRecordingsStore((s) => s.appendLog);

  const setIsPlayingSelection = useRecordingsStore(
    (s) => s.setIsPlayingSelection
  );
  const initEngineListeners = useRecordingsStore((s) => s.initEngineListeners);

  // Keep a ref snapshot for stopRecording (so we store exactly what was captured)
  const waveformRef = useRef<number[]>([]);
  useEffect(() => {
    waveformRef.current = currentWaveform;
  }, [currentWaveform]);

  // Initialize the store’s native listeners once (pushes waveform samples + updates playing state)
  useEffect(() => {
    const cleanup = initEngineListeners();
    return cleanup;
  }, [initEngineListeners]);

  const durationMs = useMemo(() => {
    // Your store saves duration as a string (m:ss) per recording item, but live duration isn’t stored.
    // For the live/active recording duration, we rely on native status? (not in store)
    // So we show "(live)" duration as 0 unless you decide to store durationMillis in Zustand later.
    return 0;
  }, []);

  async function refreshPermission() {
    appendLog("[js] requesting mic permission");
    try {
      const status = await audioEngine.requestMicPermissions();
      setPerm(status);
      appendLog(`[js] mic permission: ${status}`);
    } catch (e) {
      appendLog(`[js] mic permission error: ${String(e)}`);
    }
  }

  async function startRecording() {
    appendLog("[js] startRecording");
    try {
      if (perm !== "granted") {
        const status = await audioEngine.requestMicPermissions();
        setPerm(status);
        if (status !== "granted") {
          appendLog("[js] mic permission denied");
          return;
        }
      }

      resetCurrentWaveform();

      const { recordingId: rid } = await audioEngine.startRecording({
        intervalMs: 100,
        meteringEnabled: true,
      });

      setRecordingId(rid);
      appendLog(`[js] recording started: ${rid}`);
    } catch (e) {
      appendLog(`[js] startRecording error: ${String(e)}`);
    }
  }

  async function stopRecording() {
    if (!recordingId) return;

    appendLog("[js] stopRecording");
    try {
      const rid = recordingId;
      const result = await audioEngine.stopRecording(rid);

      const snapshot = waveformRef.current;

      appendRecording({
        file: result.uri,
        duration: formatDuration(result.durationMillis),
        waveform: snapshot,
      });

      setRecordingId(null);
      resetCurrentWaveform();

      appendLog(`[js] saved recording uri=${result.uri}`);
    } catch (e) {
      appendLog(`[js] stopRecording error: ${String(e)}`);
    }
  }

  async function play(uri: string) {
    appendLog(`[js] playUri ${uri}`);
    try {
      // (Optional) reflect playback in global state if you want
      setIsPlayingSelection(true);
      await audioEngine.playUri(uri);
      // store listener will set isPlayingSelection(false) when "playMixed finished" log fires
    } catch (e) {
      setIsPlayingSelection(false);
      appendLog(`[js] playUri error: ${String(e)}`);
    }
  }

  async function stopPlayback() {
    appendLog("[js] stopPlayback");
    try {
      await audioEngine.stopPlayback();
      setIsPlayingSelection(false);
    } catch (e) {
      appendLog(`[js] stopPlayback error: ${String(e)}`);
    }
  }

  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ParallaxScrollView
        headerBackgroundColor={{
          dark: Colors.dark.background,
          light: Colors.light.background,
        }}
        headerImage={
          <Image
            source={require("@/assets/images/partial-react-logo.png")}
            style={styles.reactLogo}
          />
        }
      >
        <ThemedView
          style={[styles.container, { paddingBottom: insets.bottom + 24 }]}
        >
          <ThemedText style={styles.title}>Audio Engine Debug</ThemedText>

          <ThemedView style={styles.row}>
            <ThemedText style={styles.kv}>Mic: {perm}</ThemedText>
            <Button
              title="Check permission"
              onPress={() => void refreshPermission()}
            />
          </ThemedView>

          <ThemedView style={{ height: 12 }} />

          <ThemedView style={styles.row}>
            <Button
              title={recordingId ? "Stop recording" : "Start recording"}
              onPress={() =>
                void (recordingId ? stopRecording() : startRecording())
              }
            />
            <ThemedView style={{ width: 12 }} />
            <Button title="Stop playback" onPress={() => void stopPlayback()} />
          </ThemedView>

          <ThemedView style={{ height: 12 }} />

          <ThemedView style={styles.statusBox}>
            <ThemedText style={styles.statusLine}>
              RecordingId: {recordingId ?? "(none)"}
            </ThemedText>
            <ThemedText style={styles.statusLine}>
              Duration:{" "}
              {recordingId
                ? "(live duration not stored yet)"
                : formatDuration(durationMs)}
            </ThemedText>
          </ThemedView>

          {recordingId && (
            <ThemedView style={{ marginTop: 12 }}>
              <ThemedText style={styles.subtitle}>
                Live waveform (store.currentWaveform)
              </ThemedText>
              <Waveform values={currentWaveform} />
            </ThemedView>
          )}

          <ThemedView style={{ height: 12 }} />

          <ThemedText style={styles.subtitle}>
            Recordings (store.recordings)
          </ThemedText>
          <ScrollView style={styles.list}>
            {recordings.length === 0 ? (
              <ThemedText style={styles.muted}>(none yet)</ThemedText>
            ) : (
              recordings.map((r) => (
                <ThemedView key={r.file} style={styles.recordingRow}>
                  <ThemedView style={{ flex: 1 }}>
                    <ThemedText style={styles.recordingTitle}>
                      {r.duration} — {r.file.split("/").slice(-1)[0]}
                    </ThemedText>
                    <Waveform values={r.waveform} />
                  </ThemedView>
                  <ThemedView style={{ width: 12 }} />
                  <Button title="Play" onPress={() => void play(r.file)} />
                </ThemedView>
              ))
            )}
          </ScrollView>

          <ThemedView style={{ height: 12 }} />

          <ThemedText style={styles.subtitle}>Logs (newest first)</ThemedText>
          <ScrollView
            style={styles.logs}
            contentContainerStyle={{ padding: 10 }}
          >
            {logs.length === 0 ? (
              <ThemedText style={styles.muted}>(no logs)</ThemedText>
            ) : (
              logs.map((l, i) => (
                <ThemedText key={`${i}-${l}`} style={styles.logLine}>
                  {l}
                </ThemedText>
              ))
            )}
          </ScrollView>
        </ThemedView>
      </ParallaxScrollView>
    </SafeAreaView>
  );
}

function Waveform({ values }: { values: number[] }) {
  console.log(values, "values");
  return (
    <ThemedView style={styles.waveformContainer}>
      {values.map((v, i) => {
        const barHeight = 6 + v * 40;
        return (
          <ThemedView key={i} style={[styles.waveBar, { height: barHeight }]} />
        );
      })}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: { fontSize: 20, fontWeight: "600", marginBottom: 12 },
  subtitle: { fontSize: 14, fontWeight: "600", marginBottom: 8 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  kv: { fontSize: 14 },

  statusBox: {
    borderWidth: 1,
    borderRadius: 8,
    borderColor: "#AAA",
    padding: 10,
  },
  statusLine: { fontSize: 12, marginBottom: 4 },

  list: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: "#AAA",
    padding: 10,
  },
  recordingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  recordingTitle: { fontSize: 12, marginBottom: 6 },
  muted: { fontSize: 12, opacity: 0.6 },

  logs: { height: 160, borderWidth: 1, borderRadius: 8, borderColor: "#AAA" },
  logLine: { fontSize: 11, marginBottom: 6 },

  waveformContainer: {
    height: 50,
    backgroundColor: "#111",
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 4,
    overflow: "hidden",
  },
  waveBar: {
    width: 3,
    marginHorizontal: 1,
    borderRadius: 999,
    backgroundColor: "#00E100",
  },
  reactLogo: {
    height: 0,
    width: 0,
    bottom: 0,
    left: 0,
    position: "absolute",
    display: "none",
  },
});
