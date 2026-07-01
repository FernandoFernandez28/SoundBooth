import { Lightning } from "@lightningjs/sdk";

interface PinBoxTemplateSpec extends Lightning.Component.TemplateSpec {
  Glow: object;
  Border: object;
  Underscore: object;
  Label: object;
}

export class PinBox
  extends Lightning.Component<PinBoxTemplateSpec>
  implements Lightning.Component.ImplementTemplateSpec<PinBoxTemplateSpec>
{
  private _value = "";
  private _selected = false;
  private _pendingOverwrite = false;

  static override _template(): Lightning.Component.Template<PinBoxTemplateSpec> {
    return {
      w: 128,
      h: 160,

      Glow: {
        mount: 0.5,
        x: 64,
        y: 80,
        w: 128,
        h: 160,
        rect: true,
        color: 0x664ade80,
        alpha: 0,
        shader: {
          type: Lightning.shaders.RoundedRectangle,
          radius: 28,
        },
      },

      Border: {
        w: 128,
        h: 160,
        rect: true,
        color: 0xff282a2b,
        shader: {
          type: Lightning.shaders.RoundedRectangle,
          radius: 12,
          stroke: 2,
          strokeColor: 0x00000000,
        },
      },

      Underscore: {
        mount: 0.5,
        x: 64,
        y: 142,
        w: 80,
        h: 3,
        rect: true,
        color: 0xffe1e3e4,
      },

      Label: {
        mount: 0.5,
        x: 64,
        y: 85,
        alpha: 0,
        text: {
          text: "",
          fontSize: 96,
          lineHeight: 96,
          letterSpacing: -1.92,
          textColor: 0xffffffff,
          textAlign: "center",
        },
      },
    };
  }

  getValue() {
    return this._value;
  }

  setValue(char: string) {
    this._value = char;
    this._pendingOverwrite = false;
    this._refresh();
  }

  setSelected(selected: boolean) {
    this._selected = selected;
    this._refresh();
  }

  setPendingOverwrite(pending: boolean) {
    this._pendingOverwrite = pending;
    this._refresh();
  }

  private _refresh() {
    const filled = this._value !== "";
    const active = filled || this._selected;
    const showOverwriteBg = this._selected || this._pendingOverwrite;

    this.tag("Glow")?.patch({
      alpha: active ? 1 : 0,
      color: filled ? 0x994ade80 : 0x3d4ade80,
    });

    this.tag("Border")?.patch({
      color: showOverwriteBg ? 0xff3a3c3d : 0xff282a2b,
      shader: {
        type: Lightning.shaders.RoundedRectangle,
        radius: 12,
        stroke: 2,
        strokeColor: active ? 0xff4ade80 : 0x00000000,
      },
    });

    this.tag("Underscore")?.patch({ alpha: filled ? 0 : 1 });

    this.tag("Label")?.patch({
      alpha: filled ? 1 : 0,
      text: { text: this._value, textColor: 0xff4ade80 },
    });
  }
}
