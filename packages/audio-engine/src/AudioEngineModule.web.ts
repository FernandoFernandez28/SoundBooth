import { NativeModule, registerWebModule } from "expo";
import { AudioEngineModuleEvents } from "./AudioEngine.types";

class AudioEngineModule extends NativeModule<AudioEngineModuleEvents> {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  loadTrack(id: string, uri: string): Promise<void> {
    return Promise.resolve();
  }

  play(): Promise<void> {
    return Promise.resolve();
  }

  stop(): Promise<void> {
    return Promise.resolve();
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  seek(seconds: number): Promise<void> {
    return Promise.resolve();
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  setTrackGain(id: string, gain01: number): Promise<void> {
    return Promise.resolve();
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  setTrackPan(id: string, pan: number): Promise<void> {
    return Promise.resolve();
  }
}

export default registerWebModule(AudioEngineModule, "AudioEngineModule");
