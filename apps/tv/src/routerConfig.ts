import { Lightning, Router } from "@lightningjs/sdk";
import { HomePage } from "./pages/HomePage";
import { JoinPage } from "./pages/JoinPage";

export const routerConfig: Router.Config = {
  root: "boot",
  routes: [
    {
      path: "$",
      component: JoinPage,
    },
    {
      path: "Home",
      component: HomePage,
      widgets: ["transport"],
    },
    {
      path: "!",
      component: Lightning.Component,
    },
    {
      path: "*",
      component: Lightning.Component,
    },
  ],
} satisfies Router.Config;

export default routerConfig;
