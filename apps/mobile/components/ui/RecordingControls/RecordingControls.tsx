import { useRecordingsStore } from "@/store/recordingsStore";
import { Animated, Button, StyleSheet } from "react-native";
import { ThemedText } from "../../ThemedText";
import ThemedView from "../../ThemedView";
import Waveform from "../Waveform/Waveform";

type Props = {
  recordingId: string | null;
  stopRecording: () => Promise<void>;
  startRecording: () => Promise<void>;
  liveWaveformHeight: Animated.Value;
  liveWaveformOpacity: Animated.AnimatedInterpolation<string | number>;
  liveWaveformMargin: Animated.AnimatedInterpolation<string | number>;
};

function RecordingControls({
  recordingId,
  stopRecording,
  startRecording,
  liveWaveformHeight,
  liveWaveformOpacity,
  liveWaveformMargin,
}: Props) {
  const currentWaveform = useRecordingsStore((s) => s.currentWaveform);
  console.log("currentWaveform length:", currentWaveform.length);
  return (
    <ThemedView style={[styles.block, styles.recordingBlock]}>
      <ThemedText style={styles.h2}>Recording</ThemedText>
      <Button
        title={recordingId ? "Stop Recording" : "Start Recording"}
        onPress={recordingId ? stopRecording : startRecording}
      />

      <Animated.View
        style={[
          styles.liveWaveformWrap,
          {
            height: liveWaveformHeight,
            opacity: liveWaveformOpacity,
            marginTop: liveWaveformMargin,
          },
        ]}
      >
        <ThemedView style={{ width: "100%" }}>
          <ThemedText style={{ marginBottom: 8, textAlign: "center" }}>
            Live waveform
          </ThemedText>
          <Waveform values={currentWaveform} />
        </ThemedView>
      </Animated.View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  block: {
    width: "100%",
    padding: 12,
    borderRadius: 12,
    borderColor: "#AAA",
    borderWidth: 1,
  },

  h2: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
  },
  recordingBlock: {
    marginBottom: 0,
  },
  liveWaveformWrap: {
    width: "100%",
    overflow: "hidden",
  },
});

export default RecordingControls;
