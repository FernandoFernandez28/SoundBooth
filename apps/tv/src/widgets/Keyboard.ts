import { Lightning } from "@lightningjs/sdk";
import Key from "../components/Key";

type KeyboardTemplateSpec = Lightning.Component.TemplateSpec & {
  Rows: Lightning.Component;
};

type KeyData = string | { label: string };
type KeyRow = KeyData[];
type KeyLayout = KeyRow[];

export default class Keyboard extends Lightning.Component<KeyboardTemplateSpec> {
  static override _template(): Lightning.Component.Template<KeyboardTemplateSpec> {
    return {
      Rows: { y: 0 },
    };
  }

  private _value: string = "";
  private _row: number = 0;
  private _col: number = 0;
  private _layout: KeyLayout = [
    ["1", "2", "3"],
    ["4", "5", "6"],
    ["7", "8", "9"],
    ["⌫", "0", "OK"],
  ];

  set layout(l: KeyLayout) {
    this._layout = l;
    this._build();
  }
  get value(): string {
    return this._value;
  }
  set value(v: string) {
    this._value = v ?? "";
    this.signal("inputChanged", this._value);
  }

  override _init() {
    this._build();
    console.log(this);
  }

  override _build() {
    const rowGap = 85,
      keyGap = 10,
      keyW = 76,
      keyH = 76;
    this.tag("Rows")?.patch({
      children: this._layout?.map((row, r) => ({
        ref: `Row${r}`,
        flex: { direction: "row" },
        children: row.map((k, c) => {
          const label = typeof k === "string" ? k : k.label;
          const kind = this._typeOfKey(label);
          const w = keyW;
          return {
            type: Key,
            label,
            kind,
            w,
            h: keyH,
            flexItem: {
              marginLeft: c === 0 ? 0 : keyGap,
              marginTop: r === 0 ? 0 : rowGap * r,
            },
            signals: { pressed: "_onKeyPressed" },
          };
        }),
      })),
    });

    console.log(this);
    this._row = 0;
    this._col = 0;
    this._refocus();
  }

  _typeOfKey(label: string): string {
    if (label === "⌫") return "backspace";
    if (label === "OK") return "OK";
    return "char";
  }

  override _getFocused(): Lightning.Component {
    const rows = this.tag("Rows");
    const row = rows?.children[this._row] as Lightning.Element | undefined;
    const key = row?.children?.[this._col] as Lightning.Component | undefined;
    return key ?? this;
  }

  //Navigate

  override _handleLeft() {
    console.log("Going left");
    return this._move(0, -1);
  }
  override _handleRight() {
    return this._move(0, +1);
  }
  override _handleUp() {
    return this._move(-1, 0);
  }
  override _handleDown() {
    return this._move(+1, 0);
  }

  _move(dr: number, dc: number) {
    const rowCount = this._layout.length;
    const rowLen = (r: number) => this._layout[r]?.length || 0;

    const r = Math.max(0, Math.min(this._row + dr, rowCount - 1));
    let c = Math.max(0, Math.min(this._col + dc, rowLen(r) - 1));

    if (this._col + dc < 0) {
      console.log("left keyboard", this._col);
      this.signal("leftEdgeKeyboard");
      return true;
    }

    console.log("row", rowLen(r), this._col);
    if (dc > 0 && this._col + dc > rowLen(r) - 1) {
      this.signal("rightEdgeKeyboard");
      return true;
    }

    if (dr !== 0 && this._col >= rowLen(r)) c = rowLen(r) - 1;

    this._row = r;
    this._col = c;
    console.log({ row: this._row, col: this._col });
    this._refocus();
    return true;
  }

  _onKeyPressed(kind: string, label: string) {
    switch (kind) {
      case "char": {
        const ch = label;
        if (this.value.length === 5) {
          this.signal("typed", this._value);
          break;
        }
        this.value = this._value + ch;
        this.signal("typed", this._value);
        break;
      }
      case "backspace":
        this.value = this._value.slice(0, -1);
        this.signal("backspace", this._value);
        break;
      case "OK":
        this.signal("submit", this._value);
        break;
    }
  }
}
