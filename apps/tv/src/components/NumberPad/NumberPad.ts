import { Lightning } from "@lightningjs/sdk";
import { NumberPadKey } from "./NumberPadKey/NumberPadKey";

interface NumberPadTemplateSpec extends Lightning.Component.TemplateSpec {
  Card: { Keys: { children?: object } };
}

const PAD_COLS = 3;
const PAD_ROWS = 4;
const KEY_W = 128;
const KEY_H = 128;
const PAD_W = 586;
const PAD_H = 754;
const PAD_RADIUS = 48;
const GAP_X = Math.floor((PAD_W - PAD_COLS * KEY_W) / (PAD_COLS + 1));
const GAP_Y = Math.floor((PAD_H - PAD_ROWS * KEY_H) / (PAD_ROWS + 1));

const KEY_CHARS = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "backspace",
  "0",
  "enter",
];

export class NumberPad
  extends Lightning.Component<NumberPadTemplateSpec>
  implements Lightning.Component.ImplementTemplateSpec<NumberPadTemplateSpec>
{
  private _focusIndex = 0;

  static override _template(): Lightning.Component.Template<NumberPadTemplateSpec> {
    const keyChildren: Record<string, object> = {};
    KEY_CHARS.forEach((char, i) => {
      const col = i % PAD_COLS;
      const row = Math.floor(i / PAD_COLS);
      keyChildren[`Key_${i}`] = {
        type: NumberPadKey,
        x: GAP_X + col * (KEY_W + GAP_X),
        y: GAP_Y + row * (KEY_H + GAP_Y),
        char,
      };
    });

    return {
      w: PAD_W,
      h: PAD_H,
      Card: {
        w: PAD_W,
        h: PAD_H,
        rect: true,
        color: 0x4019191d,
        shader: {
          type: Lightning.shaders.RoundedRectangle,
          radius: PAD_RADIUS,
          stroke: 1,
          strokeColor: 0x26ffffff,
        },
        Keys: { x: 0, y: 0, ...keyChildren },
      },
    };
  }

  override _getFocused(): Lightning.Component {
    return this._getKey(this._focusIndex);
  }

  private _getKey(i: number): NumberPadKey {
    // @ts-expect-error untyped
    return this.tag("Card.Keys")!.tag(`Key_${i}`) as NumberPadKey;
  }

  override _handleLeft(): boolean {
    if (this._focusIndex % PAD_COLS === 0) {
      this.signal("focusLeft");
      return true;
    }
    this._focusIndex--;
    this._refocus();
    return true;
  }

  override _handleRight(): boolean {
    if (this._focusIndex % PAD_COLS === PAD_COLS - 1) return false;
    this._focusIndex++;
    this._refocus();
    return true;
  }

  override _handleUp(): boolean {
    if (this._focusIndex < PAD_COLS) return false;
    this._focusIndex -= PAD_COLS;
    this._refocus();
    return true;
  }

  override _handleDown(): boolean {
    if (this._focusIndex >= KEY_CHARS.length - PAD_COLS) return false;
    this._focusIndex += PAD_COLS;
    this._refocus();
    return true;
  }

  override _handleEnter(): boolean {
    const char = KEY_CHARS[this._focusIndex];
    if (char === "enter") {
      this.signal("submit");
    } else if (char === "backspace") {
      this.signal("backspace");
    } else {
      this.signal("typed", char);
    }
    return true;
  }
}
