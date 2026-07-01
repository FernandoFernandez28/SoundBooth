import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedView } from "@/components/ThemedView";

import RecordingControls from "@/components/ui/RecordingControls/RecordingControls";
import RecordingList from "@/components/ui/RecordingList/RecordingList";
import RecordingSelection from "@/components/ui/RecordingSelection/RecordingSelection";
import useHome from "@/hooks/useHome";

function Index() {
  const {
    selectedUris,
    recordings,
    isPlayingSelection,
    stopSelected,
    playSelected,
    clearRecordings,
    toggleSelected,
    selected,
    nudgeTrack,
    recordingId,
    stopRecording,
    startRecording,
    liveWaveformHeight,
    liveWaveformOpacity,
    liveWaveformMargin,
  } = useHome();

  return (
    <SafeAreaView style={[styles.safeArea]}>
      <ThemedView style={styles.container}>
        {/** Selection transport */}
        <RecordingSelection
          selectedUris={selectedUris}
          recordings={recordings}
          isPlayingSelection={isPlayingSelection}
          stopSelected={stopSelected}
          playSelected={playSelected}
          clearRecordings={clearRecordings}
        />

        {/** Clip list */}
        <RecordingList
          toggleSelected={toggleSelected}
          selected={selected}
          nudgeTrack={nudgeTrack}
          recordings={recordings}
        />

        {/* Recording controls */}
        <RecordingControls
          recordingId={recordingId}
          stopRecording={stopRecording}
          startRecording={startRecording}
          liveWaveformHeight={liveWaveformHeight}
          liveWaveformOpacity={liveWaveformOpacity}
          liveWaveformMargin={liveWaveformMargin}
        />
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },

  container: {
    flex: 1,
    padding: 20,
    gap: 12,
  },
});

export default Index;
