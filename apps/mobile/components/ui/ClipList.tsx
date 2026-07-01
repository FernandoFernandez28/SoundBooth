import { Button, Image, Pressable, StyleSheet } from "react-native";

import { ParallaxScrollView } from "@/components/ParallaxScrollView";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/theme";
import { useAudioEngine } from "@/context/AudioEngineContext";

import { RecordingItem, TrackParams } from "@/store/recordingsStore";
import Waveform from "./Waveform/Waveform";

type Props = {
  recordings: RecordingItem[];
  getParams: (uri: string) => TrackParams;
  toggleSelected: (uri: string) => void;
  selected: Record<string, boolean>;
  nudgeTrack: (uri: string, dg: number, dp: number) => void;
};

function ClipList({
  recordings,
  getParams,
  toggleSelected,
  selected,
  nudgeTrack,
}: Props) {
  const audioEngine = useAudioEngine();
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
            {recordings.map((r, index) => {
              const params = getParams(r.file);
              return (
                <ThemedView key={r.file} style={styles.row}>
                  <ThemedView style={{ flex: 1 }}>
                    <ThemedView
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <ThemedText>
                        Clip #{index + 1} | {r.duration}
                      </ThemedText>
                      <Button
                        onPress={() => void audioEngine.playUri(r.file)}
                        title="Audition"
                      />
                      <Pressable
                        onPress={() => toggleSelected(r.file)}
                        style={({ pressed }) => [
                          styles.checkbox,
                          selected[r.file]
                            ? styles.checkboxOn
                            : styles.checkboxOff,
                          pressed && { opacity: 0.8 },
                        ]}
                      >
                        <ThemedText style={styles.checkboxThemedText}>
                          {selected[r.file] ? "✓" : ""}
                        </ThemedText>
                      </Pressable>
                    </ThemedView>

                    <Waveform values={r.waveform} />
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
                              nudgeTrack(r.file, -0.05, 0);
                            }}
                          />
                          <ThemedText
                            style={{ minWidth: 44, textAlign: "center" }}
                          >
                            {params.gain.toFixed(2)}
                          </ThemedText>
                          <Button
                            title="+"
                            onPress={() => {
                              nudgeTrack(r.file, +0.05, 0);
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
                              nudgeTrack(r.file, 0, -0.1);
                            }}
                          />
                          <ThemedText
                            style={{ minWidth: 44, textAlign: "center" }}
                          >
                            {params.pan.toFixed(2)}
                          </ThemedText>
                          <Button
                            title="+"
                            onPress={() => {
                              nudgeTrack(r.file, 0, +0.1);
                            }}
                          />
                        </ThemedView>
                      </ThemedView>
                    </ThemedView>
                  </ThemedView>
                </ThemedView>
              );
            })}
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
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#AAA",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxOn: {
    // no explicit color here—keep default; you can style later
  },
  checkboxOff: {
    // no explicit color here—keep default; you can style later
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  subtle: { opacity: 0.7 },
  checkboxThemedText: {
    fontSize: 16,
    fontWeight: "700",
  },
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

export default ClipList;
