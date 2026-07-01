import { Image, StyleSheet } from "react-native";

import { ParallaxScrollView } from "@/components/ParallaxScrollView";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/theme";

import { RecordingItem } from "@/store/recordingsStore";
import Recording from "./Recording/Recording";

type Props = {
  recordings: RecordingItem[];
  toggleSelected: (uri: string) => void;
  selected: Record<string, boolean>;
  nudgeTrack: (uri: string, dg: number, dp: number) => void;
};

function RecordingList({
  recordings,
  toggleSelected,
  selected,
  nudgeTrack,
}: Props) {
  return (
    <ThemedView style={[styles.block, styles.clipsBlock]}>
      <ThemedText style={styles.h2}>Session clips</ThemedText>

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
        {recordings.length === 0 ? (
          <ThemedText style={styles.subtle}>
            No clips yet — record something.
          </ThemedText>
        ) : (
          <ThemedView>
            {recordings.map((recording, index) => (
              <Recording
                key={`${index}-${recording.file ?? "recording"}`}
                recording={recording}
                index={index}
                toggleSelected={toggleSelected}
                selected={selected}
                nudgeTrack={nudgeTrack}
              />
            ))}
          </ThemedView>
        )}
      </ParallaxScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  clipsBlock: {
    flex: 1,
    minHeight: 0,
  },
  reactLogo: {
    height: 0,
    width: 0,
    bottom: 0,
    left: 0,
    position: "absolute",
    display: "none",
  },
  subtle: { opacity: 0.7 },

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
});

export default RecordingList;
