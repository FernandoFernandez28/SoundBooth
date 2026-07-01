import { Lightning } from "@lightningjs/sdk";
import type { Recording } from "../types/Recording";
import { TrackHeader } from "./TrackHeader";
import { TrackWaveform } from "./TrackWaveform";

export class RecordingRow extends Lightning.Component {
  static override _template(): Lightning.Component.Template {
    return {
      w: 1680,
      h: 92,

      flex: {
        alignItems: "center",
      },
      TrackHeader: {
        type: TrackHeader,
        y: -8.25,
        flexItem: {
          marginRight: 35,
        },
      },
      TrackWaveform: {
        type: TrackWaveform,
      },
    };
  }

  set data(rec: Recording) {
    this.tag("TrackHeader").data = rec;
  }

  set selected(on: boolean) {
    this.tag("TrackHeader").selected = on;
  }
}

export function formatDuration(totalSec: number) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}
