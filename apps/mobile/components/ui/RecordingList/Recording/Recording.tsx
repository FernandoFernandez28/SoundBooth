import { ThemedText } from "@/components/ThemedText";
import ThemedView from "@/components/ThemedView";

import { useAudioEngine } from "@/context/AudioEngineContext";
import { RecordingItem, useRecordingsStore } from "@/store/recordingsStore";
import { Button, Pressable, StyleSheet } from "react-native";
import Waveform from "../../Waveform/Waveform";

type Props = {
  recording: RecordingItem;
  index: number;
  toggleSelected: (uri: string) => void;
  selected: Record<string, boolean>;
  nudgeTrack: (uri: string, dg: number, dp: number) => void;
};

function Recording({
  recording,
  index,
  toggleSelected,
  selected,
  nudgeTrack,
}: Props) {
  const audioEngine = useAudioEngine();
  const gain = useRecordingsStore(
    (s) => s.trackParams[recording.file]?.gain ?? 1.0
  );
  const pan = useRecordingsStore(
    (s) => s.trackParams[recording.file]?.pan ?? 0.0
  );
  return (
    <ThemedView key={recording.file} style={styles.row}>
      <ThemedView style={{ flex: 1 }}>
        <ThemedView
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <ThemedText>
            Clip #{index + 1} | {recording.duration}
          </ThemedText>
          <Button
            onPress={() => void audioEngine.playUri(recording.file)}
            title="Audition"
          />
          <Pressable
            onPress={() => toggleSelected(recording.file)}
            style={({ pressed }) => [
              styles.checkbox,
              selected[recording.file] ? styles.checkboxOn : styles.checkboxOff,
              pressed && { opacity: 0.8 },
            ]}
          >
            <ThemedText style={styles.checkboxThemedText}>
              {selected[recording.file] ? "✓" : ""}
            </ThemedText>
          </Pressable>
        </ThemedView>

        <Waveform values={recording.waveform} />
        <ThemedView
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-around",
            marginTop: 8,
            marginBottom: 8,
          }}
        >
          {/** Bottom-right */}
          <ThemedView
            style={{
              flexDirection: "row",
              gap: 5,
              alignItems: "center",
            }}
          >
            {/** Gain */}
            <ThemedView
              style={{
                flexDirection: "row",
                gap: 4,
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1,
                borderColor: "#AAA",
                borderRadius: 20,
              }}
            >
              <ThemedText style={{ fontSize: 15, marginLeft: 8 }}>
                Gain
              </ThemedText>
              <Button
                title="-"
                onPress={() => {
                  nudgeTrack(recording.file, -0.05, 0);
                }}
              />
              <ThemedText style={{ minWidth: 44, textAlign: "center" }}>
                {gain.toFixed(2)}
              </ThemedText>
              <Button
                title="+"
                onPress={() => {
                  nudgeTrack(recording.file, +0.05, 0);
                }}
              />
            </ThemedView>

            {/** Pan */}
            <ThemedView
              style={{
                flexDirection: "row",
                gap: 4,
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1,
                borderColor: "#AAA",
                borderRadius: 20,
              }}
            >
              <ThemedText style={{ fontSize: 15, marginLeft: 8 }}>
                Pan
              </ThemedText>
              <Button
                title="-"
                onPress={() => {
                  nudgeTrack(recording.file, 0, -0.1);
                }}
              />
              <ThemedText style={{ minWidth: 44, textAlign: "center" }}>
                {pan.toFixed(2)}
              </ThemedText>
              <Button
                title="+"
                onPress={() => {
                  nudgeTrack(recording.file, 0, +0.1);
                }}
              />
            </ThemedView>
          </ThemedView>
        </ThemedView>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  checkboxOn: {
    // no explicit color here—keep default; you can style later
  },
  checkboxOff: {
    // no explicit color here—keep default; you can style later
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#AAA",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxThemedText: {
    fontSize: 16,
    fontWeight: "700",
  },
});

export default Recording;
