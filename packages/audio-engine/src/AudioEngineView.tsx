import { requireNativeView } from "expo";
import * as React from "react";
import { AudioEngineViewProps } from "./AudioEngine.types";

const NativeView: React.ComponentType<AudioEngineViewProps> =
  requireNativeView("AudioEngine");

export default function AudioEngineView(props: AudioEngineViewProps) {
  return <NativeView {...props} />;
}
