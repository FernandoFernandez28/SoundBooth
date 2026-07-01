import audioEngine, { type AudioEngineType } from "@/services/audioEngine";
import { createContext, useContext, type ReactNode } from "react";

const AudioEngineContext = createContext<AudioEngineType | null>(null);

export function AudioEngineProvider({ children }: { children: ReactNode }) {
  return (
    <AudioEngineContext.Provider value={audioEngine}>
      {children}
    </AudioEngineContext.Provider>
  );
}

export function useAudioEngine(): AudioEngineType {
  const ctx = useContext(AudioEngineContext);
  if (!ctx) {
    throw new Error("useAudioEngine must be used within <AudioEngineProvider>");
  }
  return ctx;
}
