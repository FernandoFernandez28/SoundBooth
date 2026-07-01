import { BasePage } from "./BasePage";

class ErrorPage
  extends BasePage<ErrorPage.TemplateSpec, ErrorPage.TypeConfig>
  implements BasePage.ImplementTemplateSpec<ErrorPage.TemplateSpec>
{
  static override _template(): BasePage.Template<BasePage.TemplateSpec> {
    return {
      ...super._template(),
    };
  }
}

namespace ErrorPage {
  export interface TemplateSpec extends BasePage.TemplateSpec {}
  export interface TypeConfig extends BasePage.TypeConfig {}
}

export { ErrorPage as default, ErrorPage };
