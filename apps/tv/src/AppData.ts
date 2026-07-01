import type { AppData } from "@lightningjs/sdk";

export const appData: AppData = {} satisfies AppData;

export function getAppData(): AppData {
  return appData;
}
