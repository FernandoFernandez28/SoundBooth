import { Lightning } from "@lightningjs/sdk";

class BasePage<
    Spec extends BasePage.TemplateSpec = BasePage.TemplateSpec,
    Config extends BasePage.TypeConfig = BasePage.TypeConfig
  >
  extends Lightning.Component<Spec, Config>
  implements Lightning.Component.ImplementTemplateSpec<BasePage.TemplateSpec>
{
  static override _template(): Lightning.Component.Template<BasePage.TemplateSpec> {
    return {
      ...super._template(),
    };
  }
}

namespace BasePage {
  export interface TemplateSpec extends Lightning.Component.TemplateSpec {}
  export interface TypeConfig extends Lightning.Component.TypeConfig {
    IsPage: true;
  }
  export type ImplementTemplateSpec<Spec extends TemplateSpec = TemplateSpec> =
    Lightning.Component.ImplementTemplateSpec<Spec>;
  export type Template<Spec extends TemplateSpec = TemplateSpec> =
    Lightning.Component.Template<Spec>;
}

export { BasePage, BasePage as default };
