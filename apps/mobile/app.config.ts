import { ConfigContext, ExpoConfig } from "expo/config";

const IS_DEV = process.env.APP_VARIANT === "development";
const IS_PREVIEW = process.env.APP_VARIANT === "preview";

const getUniqueIdentifier = () => {
  if (IS_DEV) {
    return "com.soundboothfx.mobile.dev";
  }

  if (IS_PREVIEW) {
    return "com.soundboothfx.mobile.preview";
  }

  return "com.soundboothfx.mobile";
};

const getAppName = () => {
  if (IS_DEV) {
    return "SoundBooth (Dev)";
  }

  if (IS_PREVIEW) {
    return "SoundBooth (Preview)";
  }

  return "SoundBooth";
};

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: getAppName(),
  slug: "sound-booth-fx-mobile",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/images/icon.png",
  scheme: "mobile",
  userInterfaceStyle: "automatic",
  newArchEnabled: true,
  splash: {
    image: "./assets/images/splash.png",
    resizeMode: "contain",
    backgroundColor: "#1A1A1A",
  },
  ios: {
    splash: {
      image: "./assets/images/splash.png",
      resizeMode: "contain",
      backgroundColor: "#1A1A1A",
    },
    supportsTablet: true,
    bundleIdentifier: getUniqueIdentifier(),
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
      NSMicrophoneUsageDescription:
        "This app records audio to create voice recordings.",
    },
  },
  android: {
    splash: {
      image: "./assets/images/splash.png",
      resizeMode: "contain",
      backgroundColor: "#1A1A1A",
    },
    adaptiveIcon: {
      backgroundColor: "#E6F4FE",
      foregroundImage: "./assets/images/android-icon-foreground.png",
    },
    edgeToEdgeEnabled: true,
    permissions: ["RECORD_AUDIO"],
    predictiveBackGestureEnabled: false,
    package: getUniqueIdentifier(),
  },
  web: {
    output: "static",
    favicon: "./assets/images/favicon.png",
  },
  plugins: ["expo-router"],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  updates: {
    url: "https://u.expo.dev/92f4efc9-ba7b-4dbf-bbf6-fa9399cfa976",
  },
  runtimeVersion: {
    policy: "appVersion",
  },
  owner: "sound-booth-fx",
  extra: {
    router: {},
    eas: {
      projectId: "92f4efc9-ba7b-4dbf-bbf6-fa9399cfa976",
    },
  },
});
