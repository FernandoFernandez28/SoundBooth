import { Lightning, Router, Utils } from "@lightningjs/sdk";
import { NumberPad } from "../components/NumberPad/NumberPad";
import { PinRow } from "../components/PinRow/PinRow";
import { SocketManager } from "../services/SocketManager";
import { BasePage } from "./BasePage";

interface JoinPageTemplateSpec extends BasePage.TemplateSpec {
  Background: {
    Header: { Title: object; Sub: object };
    PinRow: typeof PinRow;
    NumPad: typeof NumberPad;
  };
}

type FocusArea = "numpad" | "pinrow";

export class JoinPage
  extends BasePage<JoinPageTemplateSpec>
  implements BasePage.ImplementTemplateSpec<JoinPageTemplateSpec>
{
  private socketManager: SocketManager | null = null;
  private _focusArea: FocusArea = "numpad";

  // When >= 0 the next typed digit will overwrite this pin-box index (edit mode).
  // When -1 we are in normal append mode.
  private _editIndex = -1;

  static override _template(): BasePage.Template<JoinPageTemplateSpec> {
    return {
      w: 1920,
      h: 1080,
      Background: {
        w: 1920,
        h: 1080,
        src: Utils.asset("images/sign-in-bg.png"),

        Header: {
          x: 239,
          y: 229,
          Title: {
            text: {
              text: "Link your Devices",
              fontSize: 72,
              lineHeight: 90,
              letterSpacing: -0.72,
              textColor: 0xffffffff,
            },
          },
          Sub: {
            y: 114,
            w: 560,
            text: {
              text: "Download the SoundBooth app on your phone and enter the shown pin to connect your TV to your phone.",
              fontSize: 32,
              lineHeight: 48,
              letterSpacing: 0,
              textColor: 0xb3ffffff,
              wordWrap: true,
              wordWrapWidth: 560,
            },
          },
        },

        PinRow: {
          type: PinRow,
          x: 229,
          y: 598,
          signals: {
            pinSelected: "_onPinSelected",
            pinFocusLeft: "_onPinFocusLeft",
          },
        },

        NumPad: {
          type: NumberPad,
          x: 1162,
          y: 153,
          signals: {
            typed: "_onTyped",
            backspace: "_onBackspace",
            submit: "_onSubmit",
            focusLeft: "_onNumPadFocusLeft",
          },
        },
      },
    };
  }

  override _init() {
    this.socketManager = SocketManager.instance;
    this.socketManager.initConnect("http://172.16.5.113:3001");

    this.socketManager.onJoinAuth((payload) => {
      console.log("joined successfully", payload);
      Router.navigate("Home");
    });

    this.socketManager.onJoinError((err) => {
      console.log("join failed", err);
    });
  }

  override _getFocused(): Lightning.Component {
    return this._focusArea === "pinrow"
      ? this.tag("Background.PinRow")!
      : this.tag("Background.NumPad")!;
  }

  /** Left pressed on NumPad's left edge → move focus into PinRow at last box. */
  _onNumPadFocusLeft() {
    this._focusArea = "pinrow";
    this.tag("Background.PinRow")!.receiveFocus(PinRow.PIN_LENGTH - 1);
    this._refocus();
  }

  _onTyped(char: string) {
    const pinRow = this.tag("Background.PinRow")!;

    if (this._editIndex >= 0) {
      pinRow.writeToBox(this._editIndex, char);
      this._editIndex = -1;

      return;
    }

    const all = pinRow.getAllValues();
    if (all.length >= 5) return;

    for (let i = 0; i < 5; i++) {
      if (pinRow.getValue(i) === "") {
        pinRow.writeToBox(i, char);
        break;
      }
    }
  }

  _onBackspace() {
    const pinRow = this.tag("Background.PinRow")!;

    for (let i = 4; i >= 0; i--) {
      if (pinRow.getValue(i) !== "") {
        pinRow.clearBox(i);
        break;
      }
    }
  }

  _onSubmit() {
    const pin = this.tag("Background.PinRow")!.getAllValues();
    if (pin.length === 5) {
      this.socketManager?.joinRoom(pin);
    } else {
      console.warn("Pin incomplete:", pin);
    }
  }

  _onPinSelected(index: number) {
    this.tag("Background.PinRow")!.setPendingOverwrite(index, true);
    this._editIndex = index;
    this._focusArea = "numpad";
    this._refocus();
  }

  _onPinFocusLeft() {
    this._editIndex = -1;
    this._focusArea = "numpad";
    this._refocus();
  }
}
