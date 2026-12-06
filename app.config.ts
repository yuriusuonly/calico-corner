/**
 * @fileoverview Dynamic Expo app configuration sourced from .env.
 * Values are loaded by src/main.ts for wrapped scripts and by the Expo CLI directly.
 */

import type { ExpoConfig } from "expo/config";

// .env is the single source of truth for these values.
const config: ExpoConfig = {
  name: process.env.EXPO_PUBLIC_NAME!,
  description: process.env.EXPO_PUBLIC_DESCRIPTION!,
  slug: process.env.EXPO_SLUG!,
  platforms: ["android", "web"],
  userInterfaceStyle: "automatic",
  plugins: ["expo-router", "expo-font"],
  experiments: {
    typedRoutes: true,
  },
  web: {
    bundler: "metro",
    output: "static",
    favicon: "./png/calico-corner_logo_1024x1024.png",
  },
  android: {
    package: `${process.env.ORGANIZATION}.${process.env.EXPO_SLUG}`,
    icon: "./png/calico-corner_logo_1024x1024.png",
  },
  extra: {
    router: {
      asyncRoutes: {
        web: true,
      },
    },
    eas: {
      projectId: process.env.EXPO_PROJECT_ID,
    },
  },
};

export default config;
