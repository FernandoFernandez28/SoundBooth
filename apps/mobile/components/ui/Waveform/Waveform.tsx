import { FlatList, StyleSheet } from "react-native";
import ThemedView from "../../ThemedView";

type WaveformProps = {
  values: number[];
};

function Waveform({ values }: WaveformProps) {
  return (
    <ThemedView style={styles.waveformContainer}>
      <FlatList
        data={values}
        keyExtractor={(_, index) => index.toString()}
        horizontal
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => {
          const barHeight = 6 + item * 40;

          return <ThemedView style={[styles.waveBar, { height: barHeight }]} />;
        }}
        contentContainerStyle={styles.contentContainer}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  waveformContainer: {
    height: 50,
    backgroundColor: "#111",
    borderRadius: 8,
    overflow: "hidden",
  },

  contentContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 4,
  },

  waveBar: {
    width: 3,
    marginHorizontal: 1,
    borderRadius: 999,
    backgroundColor: "#00E100",
  },
});

export default Waveform;
