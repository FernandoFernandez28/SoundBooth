import { RecordingItem } from "@/store/recordingsStore";
import { Button, StyleSheet } from "react-native";
import { ThemedText } from "../../ThemedText";
import ThemedView from "../../ThemedView";

type Props = {
  selectedUris: string[];
  recordings: RecordingItem[];
  isPlayingSelection: boolean;
  stopSelected: () => Promise<void>;
  playSelected: () => Promise<void>;
  clearRecordings: () => void;
};

function RecordingSelection({
  selectedUris,
  recordings,
  isPlayingSelection,
  stopSelected,
  playSelected,
  clearRecordings,
}: Props) {
  return (
    <ThemedView style={styles.block}>
      <ThemedText style={styles.h2}>Playback</ThemedText>
      <ThemedText style={styles.subtle}>
        Selected clips: {selectedUris.length} / {recordings.length}
      </ThemedText>

      <ThemedView style={styles.transportRow}>
        <Button
          title={isPlayingSelection ? "Stop" : "Play Selected"}
          onPress={isPlayingSelection ? stopSelected : playSelected}
          disabled={!isPlayingSelection && selectedUris.length === 0}
        />
        <ThemedView style={{ width: 12 }} />
        <Button
          title="Clear Recordings"
          onPress={clearRecordings}
          disabled={recordings.length === 0}
        />
      </ThemedView>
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
  subtle: { opacity: 0.7 },
  transportRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },
});

export default RecordingSelection;
