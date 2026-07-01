import { Lightning, Router } from "@lightningjs/sdk";
import { TransportControls } from "./widgets/TransportControls";
import routerConfig from "./routerConfig";

interface AppTemplateSpec extends Router.App.TemplateSpec {
  Widgets: {
    Transport: typeof TransportControls;
  };
}

export class App
  extends Router.App<AppTemplateSpec>
  implements Lightning.Component.ImplementTemplateSpec<AppTemplateSpec>
{
  static override _template(): Lightning.Component.Template<AppTemplateSpec> {
    return {
      ...super._template(),

      Widgets: {
        Transport: { type: TransportControls },
      },
    };
  }

  override _setup() {
    Router.startRouter(routerConfig);
  }
}

export function getApp(): typeof App {
  return App;
}
