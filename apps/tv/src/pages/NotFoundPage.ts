import { BasePage } from "./BasePage";

class NotFoundPage
  extends BasePage<NotFoundPage.TemplateSpec, NotFoundPage.TypeConfig>
  implements BasePage.ImplementTemplateSpec<NotFoundPage.TemplateSpec>
{
  static override _template(): BasePage.Template<BasePage.TemplateSpec> {
    return {
      ...super._template(),
    };
  }
}

namespace NotFoundPage {
  export interface TemplateSpec extends BasePage.TemplateSpec {}
  export interface TypeConfig extends BasePage.TypeConfig {}
}

export { NotFoundPage as default, NotFoundPage };
