import { Router } from "@lightningjs/sdk";
import { RecordingRow } from "../components/RecordingRow";
import { TimelineBar } from "../components/TimelineBar";
import { SocketManager } from "../services/SocketManager";
import type { Recording } from "../types/Recording";
import { BasePage } from "./BasePage";

const backendBase = "http://172.16.5.113:3001";

interface HomePageTemplateSpec extends BasePage.TemplateSpec {
  Background: {
    Header: { Title: object; Sub: object };
    DAW: {
      List: {
        children: RecordingRow[];
      };
      Timeline: typeof TimelineBar;
    };
    Footer: { Hint: object; Selected: object };
  };
}

export class HomePage
  extends BasePage<HomePageTemplateSpec>
  implements BasePage.ImplementTemplateSpec<HomePageTemplateSpec>
{
  private static readonly TIMELINE_WIDTH = 1600;
  private _index = 0;
  private recordings: Recording[] = [];
  private socketManager = SocketManager.instance;
  private activeTrackId: string | null = null;

  static override _template(): BasePage.Template<HomePageTemplateSpec> {
    return {
      Background: {
        w: 1920,
        h: 1080,
        rect: true,
        color: 0xff19191b,

        DAW: {
          y: 212,

          List: { x: 50, y: 85 },

          Timeline: {
            type: TimelineBar,
            x: 300,
          },
        },
      },
    };
  }

  Background = this.tag("Background")!;

  List = this.Background.tag("DAW.List")!;

  Timeline = this.Background.tag("DAW.Timeline") as TimelineBar;

  override _firstActive() {
    Router.focusWidget("Transport");
  }

  override _init() {
    console.log("hello im inside init");
    console.log(this.widgets);
    this.socketManager.onNewRecording((rec) => {
      console.log("📩 new recording", rec);

      const item: Recording = {
        id: rec.id,
        title: rec.title,
        ownerName: rec.ownerName,
        url: backendBase + rec.url,
        durationSec: rec.durationSec,
        // sentAt: new Date(rec.createdAt).toLocaleDateString(),
        isNew: true,
      };

      // update state
      this.recordings = [...this.recordings, item];

      this._index = 0;

      this.renderList();
      this.Timeline.recordingsList = this.recordings;

      this.Timeline.activeTrack = item;

      // update UI list (example – adjust to your list rendering approach)
      // this._renderList();
    });
  }

  override _focus() {
    this._index = 0;
    this.updateSelection();
  }

  private renderList() {
    const latestRecording = (list: Recording[], index: number) => {
      return list.length - 1 === index;
    };

    const items = this.recordings.map((rec, i) => ({
      type: RecordingRow,
      y: i * 125,
      data: rec,
    })); // Patch is preferred in Lightning (avoids some mutation issues)

    this.List.patch({ children: items });

    const rows = this.List.children as unknown as RecordingRow[];

    rows.forEach((row, i) => {
      const targetY = i * 125;

      if (latestRecording(this.recordings, i)) {
        row.patch({ alpha: 0, y: targetY + 200 });
        row.setSmooth("y", targetY);
        row.setSmooth("alpha", 1);
      } else {
        row.setSmooth("y", targetY);
      }
    }); // keep selection safe

    this._index = Math.min(
      this._index,
      Math.max(0, this.recordings.length - 1)
    );
    // this.updateSelection(); // this.updatePlaybackTimeline();
  }

  private updateSelection(removeSelection: boolean = true) {
    const list = this.List.children as unknown as RecordingRow[];
    if (removeSelection) {
      list.forEach((row, i) => (row.selected = i === this._index));
    } else {
      list.forEach((row) => (row.selected = removeSelection));
    }

    // Simple scroll: keep selection roughly centered
    const targetY = Math.max(0, this._index * 104 - 420);
    this.List.setSmooth("y", 85 - targetY);
  }

  override _handleUp() {
    if (this._index === 0) {
      this.updateSelection(false);
      Router.focusWidget("Transport");
      return true;
    }

    this._index -= 1;
    this.updateSelection();

    return true;
  }

  override _handleDown() {
    this._index = Math.min(this.recordings.length - 1, this._index + 1);
    this.updateSelection();
    return true;
  }

  override _handleEnter() {
    const rec = this.recordings[this._index];
    if (!rec) return;
    this.Timeline.activeTrack = rec;

    // Optional: mark as "not new" when selected
    rec.isNew = false;
    // re-apply row data so dot disappears
    const row = this.List.children[this._index] as unknown as RecordingRow;
    if (row) {
      row.data = rec;
    }
    return true;
  }
}
