import { defineConfig } from "eslint/config";
import expoConfig from "expo-module-scripts/eslint.config.base";

export default defineConfig([
  expoConfig,
  {
    ignores: ["dist/*", "eas-build-pre-install.cjs", "metro.config.js"],
  },
]);
