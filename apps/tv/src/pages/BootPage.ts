import { BasePage } from "./BasePage";

class BootPage
  extends BasePage<BootPage.TemplateSpec, BootPage.TypeConfig>
  implements BasePage.ImplementTemplateSpec<BootPage.TemplateSpec>
{
  static override _template(): BasePage.Template<BasePage.TemplateSpec> {
    return {
      ...super._template(),
    };
  }
}

namespace BootPage {
  export interface TemplateSpec extends BasePage.TemplateSpec {}
  export interface TypeConfig extends BasePage.TypeConfig {}
}

export { BootPage, BootPage as default };
