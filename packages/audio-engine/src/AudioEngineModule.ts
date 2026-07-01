import { NativeModule, requireNativeModule } from "expo";
import type {
  AudioEngineModuleEvents,
  StartRecordingOptions,
  StopRecordingResult,
} from "./AudioEngine.types";

declare class AudioEngineModule extends NativeModule<AudioEngineModuleEvents> {
  requestMicPermissions(): Promise<"granted" | "denied">;

  startRecording(
    options?: StartRecordingOptions
  ): Promise<{ recordingId: string }>;

  stopRecording(recordingId: string): Promise<StopRecordingResult>;

  playUri(uri: string): Promise<void>;

  stopPlayback(): Promise<void>;

  playMixed(uris: string[]): Promise<void>;

  setTrackParams(uri: string, gain: number, pan: number): Promise<void>;
}

// This call loads the native module object from the JSI.
export default requireNativeModule<AudioEngineModule>("AudioEngine");
