import { Lightning } from "@lightningjs/sdk";

type KeyTemplateSpec = Lightning.Component.TemplateSpec & {
  Label: object;
};

export default class Key extends Lightning.Component<KeyTemplateSpec> {
  static override _template(): Lightning.Component.Template<KeyTemplateSpec> {
    return {
      w: 100,
      h: 100,
      rect: true,
      color: 0x22ffffff,
      transitions: { scale: { duration: 0.12, timingFunction: "ease-out" } },
      Label: {
        mount: 0.5,
        x: (w: number) => w / 2,
        y: (h: number) => h / 2,
        text: { text: "", fontSize: 28 },
      },
    };
  }

  private _label: string = "";
  private _kind: string = "";

  set label(v: string) {
    this._label = v;
    this.tag("Label")?.patch({ text: { text: v } });
  }
  set kind(v: string) {
    this._kind = v;
  }
  setLabel(v: string): void {
    this.label = v;
  }

  override _focus(): void {
    this.patch({ smooth: { scale: 1.08, color: 0x44ffffff } });
  }

  override _unfocus(): void {
    this.patch({ smooth: { scale: 1.0, color: 0x22ffffff } });
  }

  override _handleEnter(): boolean {
    this.signal("pressed", this._kind || "char", this._label);
    console.log(this._kind);
    console.log(this._label);
    return true;
  }
}
