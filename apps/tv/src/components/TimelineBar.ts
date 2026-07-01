import { Lightning } from "@lightningjs/sdk";
import { Recording } from "../types/Recording";
import { AudioPlayerManager } from "../services/AudioPlayerService";

export class TimelineBar extends Lightning.Component {
  private static readonly TIMELINE_WIDTH = 1600;
  private activeTrackId: string | null = null;
  private recordings: Recording[] | null = null;
  private currentTrack: Recording | null = null;
  static override _template(): Lightning.Component.Template {
    return {
      w: 300,
      Elapsed: {
        x: -200,
        text: { text: "00:00.000", fontSize: 28, textColor: 0xffd6d6d6 },
      },
      Ticks: {
        children: {},
      },
      Base: {
        y: 38,
      },
      Fill: {
        y: 38,
        x: -300,
        w: TimelineBar.TIMELINE_WIDTH + 300,
        h: 1,
        rect: true,
        color: 0xffffffff,
      },
      Playhead: {
        x: 0,
        y: 35,
        w: 2,
        h: 1080,
        rect: true,
        color: 0xffff0000,
      },
    };
  }

  Ticks = this.tag("Ticks")!;

  override _init() {
    AudioPlayerManager.consumer(
      this as unknown as Parameters<typeof AudioPlayerManager.consumer>[0]
    );
    const noOfTicks = 64;
    const spacing = TimelineBar.TIMELINE_WIDTH / noOfTicks;

    const children: Record<string, Lightning.Component.Template> = {};

    for (let i = 0; i <= noOfTicks; i++) {
      const isSmallBar = i % 4;
      children[`Tick${i}`] = {
        x: i * spacing,
        y: 0,
        Line: {
          y: isSmallBar ? 26 : -18,
          w: 2,
          h: isSmallBar ? 12 : 56,
          rect: true,
          color: 0xffffffff,
        },
        Label: isSmallBar
          ? undefined
          : {
              x: 10,
              y: -20,
              text: {
                text: `${i / 4}`,
                fontSize: 24,
                textColor: 0xffffffff,
              },
            },
      };
    }

    this.tag("Ticks")?.patch({ children });
  }

  set activeTrack(track: Recording) {
    this.currentTrack = track;

    if (this.activeTrackId !== track.id) this.activeTrackId = track.id;

    AudioPlayerManager.armTrack(track);

    this.updatePlaybackTimeline();
  }

  set recordingsList(recordings: Recording[]) {
    this.recordings = recordings;
    this.updatePlaybackTimeline();
  }

  private formatTime(totalSec: number): string {
    const safe = Math.max(0, totalSec);
    const minutes = Math.floor(safe / 60);
    const seconds = Math.floor(safe % 60);
    const milliseconds = Math.floor((safe % 1) * 1000);
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
      2,
      "0"
    )}.${String(milliseconds).padStart(3, "0")}`;
  }

  private updatePlaybackTimeline() {
    const currentTime = AudioPlayerManager.currentTime || 0;
    const activeDuration = Number.isFinite(AudioPlayerManager.duration)
      ? AudioPlayerManager.duration
      : 0;

    const ratio =
      activeDuration > 0
        ? Math.max(0, Math.min(1, currentTime / activeDuration))
        : 0;
    const base = this.tag("Base");

    if (base) {
      base.w = activeDuration * 96;
    }
    const x = Math.floor(base.w * ratio);
    const playhead = this.tag("Playhead");
    const elapsed = this.tag("Elapsed");

    if (elapsed?.text) {
      elapsed.text.text = this.activeTrackId
        ? this.formatTime(currentTime)
        : this.formatTime(0);
    }

    if (playhead) {
      playhead.patch({
        x,
      });
    }
  }

  $audioPlayerTimeUpdate() {
    console.log("hello im in the player time update");
    this.updatePlaybackTimeline();
  }

  $audioPlayerDurationChange() {
    this.updatePlaybackTimeline();
  }

  $audioPlayerPlay() {
    this.updatePlaybackTimeline();
  }

  $audioPlayerPause() {
    this.updatePlaybackTimeline();
  }

  $audioPlayerEnded() {
    this.updatePlaybackTimeline();
  }
}
