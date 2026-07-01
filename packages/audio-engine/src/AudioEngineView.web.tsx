import * as React from "react";
import { AudioEngineViewProps } from "./AudioEngine.types";

export default function AudioEngineView(props: AudioEngineViewProps) {
  return (
    <div>
      <iframe
        style={{ flex: 1 }}
        src={props.url}
        onLoad={() => props.onLoad({ nativeEvent: { url: props.url } })}
      />
    </div>
  );
}
