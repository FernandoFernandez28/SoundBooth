import { Lightning } from "@lightningjs/sdk";
import { appIcons, AppIconEnum } from "../services/AppIconManager";
export class TrackWaveform extends Lightning.Component {
  static override _template(): Lightning.Component.Template {
    return {
      h: 112,
      w: 333,
      Background: {
        h: 112,
        w: 333,
        rect: true,
        color: 0xff31b97a,
        shader: {
          type: Lightning.shaders.RoundedRectangle,
          radius: 8,
        },
      },
      Waveform: {
        y: (h: number) => h / 2,
        x: (w: number) => w / 2,
        mount: 0.5,
        texture: Lightning.Tools.getSvgTexture(
          appIcons[AppIconEnum.Waveform].svg,
          333,
          38
        ),
      },
    };
  }
}
