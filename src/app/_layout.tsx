/**
 * @fileoverview Root layout for the Calico Corner Expo Router app.
 */

import {
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold,
  useFonts,
} from "@expo-google-fonts/outfit";
import { Stack } from "expo-router";
import Title from "expo-router/head";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

/**
 * Render the root navigation stack once the Outfit family is loaded.
 *
 * @returns The app's root Stack navigator.
 */
export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_600SemiBold,
    Outfit_700Bold,
  });

  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <Title>
        <title>{process.env.EXPO_PUBLIC_NAME}</title>
      </Title>
      <Stack screenOptions={{ headerShown: false }} />
    </SafeAreaProvider>
  );
}
