import {
  type StyleProp,
  View,
  type ViewProps,
  type ViewStyle,
} from "react-native";

import { useThemeColor } from "@/hooks/useThemeColor";

function ThemedView({
  style,
  lightColor,
  darkColor,
  ...otherProps
}: ThemedView.Props) {
  const backgroundColor = useThemeColor(
    { light: lightColor, dark: darkColor },
    "background"
  );

  return <View style={[{ backgroundColor }, style]} {...otherProps} />;
}

declare namespace ThemedView {
  export type Style = Omit<ViewStyle, "backgroundColor">;

  export type Props = Omit<ViewProps, "style"> & {
    lightColor?: string;
    darkColor?: string;
    style?: StyleProp<Style>;
  };
}

export { ThemedView as default, ThemedView };
