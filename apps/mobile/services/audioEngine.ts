import AudioEngine from "@sound-booth-fx/audio-engine";

export type AudioEngineType = typeof AudioEngine;

// Single shared instance for the whole app.
// (Also makes it easy to mock/replace in tests if needed.)
const audioEngine: AudioEngineType = AudioEngine;

export default audioEngine;
