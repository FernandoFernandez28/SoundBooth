import Lightning from "@lightningjs/sdk/src/Lightning";
// import { BasePage } from "./BasePage";

// interface JoinPageTemplateSpec extends BasePage.TemplateSpec {
//   Background: {
//     Header: { Title: object; Sub: object };
//     Input: { Box: object; Value: Object; KeyboardContainer: object };
//   };
// }

export class TextInput extends Lightning.Component {
  static override _template() {
    return {
      rect: true,
      w: 500,
      h: 80,
      color: 0xff2a2a2d,
      shader: {
        type: Lightning.shaders.RoundedRectangle,
        radius: 0,
        strokeWidth: 0,
      },
    };
  }

  override _focus() {
    this.patch({
      shader: {
        strokeWidth: 3,
      },
    });
  }
}
