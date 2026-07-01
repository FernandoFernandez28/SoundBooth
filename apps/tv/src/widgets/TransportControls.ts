import { Router } from "@lightningjs/sdk";
import Lightning from "@lightningjs/sdk/src/Lightning";
import { AppIconEnum, appIcons } from "../services/AppIconManager";
import { AudioPlayerManager } from "../services/AudioPlayerService";

export class TransportControls extends Lightning.Component {
  private index: number = 0;
  private static readonly SEEK_STEP_SECONDS = 1;
  private Buttons = ["Rewind", "PlayPause", "FromStart", "Skip"];
  static override _template(): Lightning.Component.Template {
    return {
      y: 100,
      x: 738,
      w: 296,
      h: 80,
      rect: true,
      color: 0xff29292b,

      shader: {
        type: Lightning.shaders.RoundedRectangle,
        radius: 40,
      },

      Rewind: {
        w: 64,
        h: 64,
        x: 8,
        y: 8,
        Focus: {
          w: 64,
          h: 64,
          rect: true,
          color: 0x40ffffff,
          shader: {
            type: Lightning.shaders.RoundedRectangle,
            radius: 32,
          },
          alpha: 0,
        },
        Icon: {
          texture: Lightning.Tools.getSvgTexture(
            appIcons[AppIconEnum.Rewind10].svg,
            30,
            30
          ),
          mount: 0.5,
          x: 32,
          y: 32,
        },
      },

      PlayPause: {
        w: 64,
        h: 64,
        x: 80,
        y: 8,
        Focus: {
          alpha: 0,
          Border: {
            w: 66,
            h: 66,
            x: -1,
            y: -1,

            rect: true,
            color: 0xffffffff,

            shader: {
              type: Lightning.shaders.RoundedRectangle,
              radius: 33,
            },
          },

          Glow: {
            w: 80,
            h: 80,
            x: -8,
            y: -8,
            rect: true,
            color: 0xffffa13e,
            shader: { type: Lightning.shaders.RoundedRectangle, radius: 40 },
            texture: Lightning.Tools.getShadowRect(80, 80, 40, 10, 10),
          },
        },
        BG: {
          w: 64,
          h: 64,
          rect: true,
          color: 0xff58330d,
          shader: {
            type: Lightning.shaders.RoundedRectangle,
            radius: 32,
          },
        },
        Icon: {
          texture: Lightning.Tools.getSvgTexture(
            appIcons[AppIconEnum.Pause].svg,
            30,
            30
          ),
          color: 0xffffa13e,
          mount: 0.5,
          x: 32,
          y: 32,
        },
      },

      FromStart: {
        w: 100,
        h: 100,
        x: 152,
        y: 8,
        Focus: {
          w: 64,
          h: 64,
          rect: true,
          color: 0x40ffffff,
          shader: {
            type: Lightning.shaders.RoundedRectangle,
            radius: 32,
          },
          alpha: 0,
        },
        Icon: {
          texture: Lightning.Tools.getSvgTexture(
            appIcons[AppIconEnum.FromStart].svg,
            30,
            30
          ),
          mount: 0.5,
          x: 32,
          y: 32,
        },
      },

      Skip: {
        w: 64,
        h: 64,
        x: 224,
        y: 8,
        Focus: {
          w: 64,
          h: 64,
          rect: true,
          color: 0x40ffffff,
          shader: {
            type: Lightning.shaders.RoundedRectangle,
            radius: 32,
          },
          alpha: 0,
        },
        Icon: {
          texture: Lightning.Tools.getSvgTexture(
            appIcons[AppIconEnum.Skip10].svg,
            30,
            30
          ),
          mount: 0.5,
          x: 32,
          y: 32,
        },
      },
    };
  }

  override _init() {
    AudioPlayerManager.consumer(
      this as unknown as Parameters<typeof AudioPlayerManager.consumer>[0]
    );
  }

  // override _firstActive(){
  //   this.showFocus();
  // }

  override _focus() {
    this.showFocus();
  }

  override _unfocus() {
    this.hideFocus();
  }

  override _handleLeft() {
    if (this.index === 0) return true;

    this.hideFocus();
    this.index -= 1;
    this.showFocus();

    return true;
  }

  override _handleRight() {
    if (this.index === this.Buttons.length - 1) return true;

    this.hideFocus();
    this.index += 1;
    this.showFocus();

    return true;
  }

  override _handleEnter() {
    switch (this.Buttons[this.index]) {
      case "PlayPause":
        AudioPlayerManager.playPause();
        return true;
      case "Skip":
        AudioPlayerManager.skip(TransportControls.SEEK_STEP_SECONDS);
        return true;
      case "Rewind":
        AudioPlayerManager.skip(-TransportControls.SEEK_STEP_SECONDS);
        return true;
      case "FromStart":
        AudioPlayerManager.stop();
        return true;
      default:
        return true;
    }
  }

  override _handleDown() {
    Router.focusPage();
    return true;
  }

  private showFocus() {
    this.tag(`${this.Buttons[this.index]}.Focus`)!.patch({
      alpha: 1,
    });
  }

  private hideFocus() {
    this.tag(`${this.Buttons[this.index]}.Focus`)!.patch({
      alpha: 0,
    });
  }

  private togglePlayButton() {
    const isPlaying = AudioPlayerManager.playing();
    const playbackIcon = isPlaying ? AppIconEnum.Play : AppIconEnum.Pause;

    this.tag(`PlayPause.BG`)!.patch({
      color: isPlaying ? 0xff134b1b : 0xff58330d,
    });

    this.tag("PlayPause.Focus.Glow")!.patch({
      color: isPlaying ? 0xff134b1b : 0xff58330d,
    });

    this.tag("PlayPause.Icon")!.patch({
      texture: Lightning.Tools.getSvgTexture(
        appIcons[playbackIcon].svg,
        30,
        30
      ),
      color: isPlaying ? 0xff00e100 : 0xffffa13e,
    });
  }

  $audioPlayerPlay() {
    console.log("play button fireddddd");
    this.togglePlayButton();
  }

  $audioPlayerEnded() {
    this.togglePlayButton();
  }

  $audioPlayerPause() {
    this.togglePlayButton();
  }
}
