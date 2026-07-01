import { Lightning } from "@lightningjs/sdk";

interface NumberPadKeyTemplateSpec extends Lightning.Component.TemplateSpec {
  Glow: object;
  BgRect: object;
  Label: object;
}

export class NumberPadKey
  extends Lightning.Component<NumberPadKeyTemplateSpec>
  implements
    Lightning.Component.ImplementTemplateSpec<NumberPadKeyTemplateSpec>
{
  private _char = "";

  static override _template(): Lightning.Component.Template<NumberPadKeyTemplateSpec> {
    return {
      w: 128,
      h: 128,

      Glow: {
        mount: 0.5,
        x: 64,
        y: 64,
        w: 128,
        h: 128,
        rect: true,
        color: 0x804ade80,
        alpha: 0,
        shader: {
          type: Lightning.shaders.RoundedRectangle,
          radius: 16,
        },
      },

      BgRect: {
        w: 128,
        h: 128,
        rect: true,
        color: 0xff282a2b,
        shader: {
          type: Lightning.shaders.RoundedRectangle,
          radius: 16,
        },
      },

      Label: {
        mount: 0.5,
        x: 64,
        y: 64,
        text: {
          text: "",
          fontSize: 48,
          lineHeight: 48,
          letterSpacing: 0,
          textColor: 0xffffffff,
          textAlign: "center",
        },
      },
    };
  }

  set char(value: string) {
    this._char = value;
    const display =
      value === "backspace" ? "⌫" : value === "enter" ? "→" : value;
    this.tag("Label")!.patch({ text: { text: display } });
  }

  get char() {
    return this._char;
  }

  override _focus() {
    this.tag("Glow")?.patch({ alpha: 1 });
    this.tag("BgRect")?.patch({ color: 0xff6bfb9a });
    this.tag("Label")?.patch({ text: { textColor: 0xff000000 } });
  }

  override _unfocus() {
    this.tag("Glow")?.patch({ alpha: 0 });
    this.tag("BgRect")?.patch({ color: 0xff282a2b });
    this.tag("Label")?.patch({ text: { textColor: 0xffffffff } });
  }
}
