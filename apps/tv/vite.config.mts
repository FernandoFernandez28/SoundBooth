/// <reference types="vitest/config" />

import { defineConfig, loadEnv, UserConfig } from "vite";

import { name, version } from "#package.json";

const config = defineConfig(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async ({ command, mode, isSsrBuild, isPreview }) => {
    if (isSsrBuild) throw new Error("SSR builds not supported on device");

    const env = loadEnv(mode, process.cwd(), "");

    const base = env["VITE_PUBLIC_BASE"] ?? "/";

    const define = {
      __APP_VERSION__: JSON.stringify(version),
      __APP_NAME__: JSON.stringify(name),
      __NODE_ENV__: JSON.stringify(env["NODE_ENV"]),
    };

    const sharedOptions = Object.freeze<UserConfig>({
      root: process.cwd(),
      base: base,

      publicDir: "public",
      appType: "spa",
      define: define,
      // test: testConfig,
      resolve: {
        // alias: {
        //   "juce-framework-frontend": juceAlias,
        // },
      },
      build: {
        rollupOptions: {
          output: {
            // stable names (no hashes)
            entryFileNames: "assets/[name].js",
            chunkFileNames: "assets/[name].js",
            assetFileNames: "assets/[name][extname]",
          },
        },
      },
    });

    const options = {
      development: Object.freeze<UserConfig>({}),
      production: Object.freeze<UserConfig>({}),
    };

    switch (command) {
      case "serve": {
        return {
          mode: "development",
          ...sharedOptions,
          ...options.development,
        } satisfies UserConfig;
      }
      case "build":
      default: {
        return {
          mode: "production",
          ...sharedOptions,
          ...options.production,
        } satisfies UserConfig;
      }
    }
  }
);

export default config;
