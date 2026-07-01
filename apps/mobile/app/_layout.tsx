import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import "react-native-reanimated";

import { Platform } from "react-native";

import { AudioEngineProvider } from "@/context/AudioEngineContext";
import { SocketContext } from "@/context/SocketContext";
import { useColorScheme } from "@/hooks/useColorScheme.web";
import { SocketManager } from "@/services/SocketManager";

export const unstable_settings = {
  anchor: "(tabs)",
};

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();

  const [loaded] = useFonts({
    Roboto: require("../assets/fonts/Roboto.ttf"),
    "Roboto-Regular": require("../assets/fonts/Roboto-Regular.ttf"),
  });

  const [socketManager] = useState(() => {
    const backendBase =
      Platform.OS === "android"
        ? "http://10.0.2.2:3001"
        : "http://172.16.5.113:3001";

    const sm = new SocketManager();
    sm.init(backendBase);
    return sm;
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hide();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <SocketContext.Provider value={socketManager}>
      <AudioEngineProvider>
        <ThemeProvider
          value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
        >
          <Stack>
            <Stack.Screen name="room" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          </Stack>
          <StatusBar style="auto" />
        </ThemeProvider>
      </AudioEngineProvider>
    </SocketContext.Provider>
  );
}
