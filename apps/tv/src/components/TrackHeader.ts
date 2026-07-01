import { Lightning } from "@lightningjs/sdk";
import { AppIconEnum, appIcons } from "../services/AppIconManager";
import { Recording } from "../types/Recording";

export class TrackHeader extends Lightning.Component {
  static readonly PADDING: 8;

  static override _template(): Lightning.Component.Template {
    return {
      w: 216,
      h: 77,

      Border: {
        // mount: 0.5,
        x: -2,
        y: -2,

        w: 236,
        h: 97,

        rect: true,
        color: 0xffffffff,
        alpha: 0,

        shader: {
          type: Lightning.shaders.RoundedRectangle,
          radius: 11,
        },
      },

      Glow: {
        // mount: 0.5,
        x: -12,
        y: -12,
        w: 256,
        h: 117,
        rect: true,
        color: 0xff00e100,
        alpha: 0,
        shader: { type: Lightning.shaders.RoundedRectangle, radius: 14 },
        texture: Lightning.Tools.getShadowRect(256, 117, 14, 15, 10),
      },

      Card: {
        w: 216,
        h: 77,
        rect: true,
        color: 0xff31bd7c,
        shader: { type: Lightning.shaders.RoundedRectangle, radius: 8 },
        flex: {
          padding: 8,
          direction: "column",
          justifyContent: "space-between",
        },
        flexItem: {
          marginTop: 17.5,
          marginBottom: 17.5,
        },
        TopRow: {
          h: 35,
          w: 70,
          flex: {
            direction: "row",
            alignItems: "center",
          },
          ToggleMute: {
            w: 35,
            h: 35,
            flexItem: {
              marginRight: 10,
            },
            IconContainer: {
              h: 35,
              w: 35,
              Bg: {
                w: 35,
                h: 35,
                rect: true,
                color: 0x1affffff,
                shader: {
                  type: Lightning.shaders.RoundedRectangle,
                  radius: 17.5,
                },
              },
              Icon: {
                mount: 0.5,
                x: 17.5,
                y: 17.5,
                texture: Lightning.Tools.getSvgTexture(
                  appIcons[AppIconEnum.Mute].svg,
                  15,
                  18
                ),
              },
            },
          },
          Owner: {
            //   x: 45,
            text: { fontSize: 24 },
          },
        },
        BottomRow: {
          flex: {
            direction: "row",
            justifyContent: "space-between",
            alignItems: "center",
          },
          Icon: {
            texture: Lightning.Tools.getSvgTexture(
              appIcons[AppIconEnum.Microphone].svg,
              19,
              18
            ),
          },
          Title: {
            text: { fontSize: 24, fontStyle: "bold" },
          },
        },
      },
    };
  }

  set selected(on: boolean) {
    this.patch({
      Glow: {
        smooth: { alpha: on ? 1 : 0 },
      },
      Border: {
        smooth: { alpha: on ? 1 : 0 },
      },
    });
  }

  set data(rec: Recording) {
    this.patch({
      Card: {
        BottomRow: {
          Title: {
            text: {
              text: rec.title,
            },
          },
        },
        TopRow: {
          Owner: {
            text: {
              text: rec.ownerName,
            },
          },
        },
      },
    });
  }
}
