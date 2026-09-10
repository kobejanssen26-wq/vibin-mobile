import type { ExpoConfig } from "expo/config";

/**
 * VIBIN app config.
 *
 * TARGET: Google Play (Android). The iOS block is kept minimal so `expo start`
 * and Expo Go still work for local development, but no iOS build is produced or
 * submitted. Removing the whole `ios` key later is safe.
 *
 * The app talks to the same backend as vibin.be. Override the API base for a
 * local Worker with EXPO_PUBLIC_API_BASE (e.g. http://192.168.x.x:8788/api).
 */
const API_BASE = process.env.EXPO_PUBLIC_API_BASE ?? "https://vibin.be/api";
const WEB_ORIGIN = "https://vibin.be";

const config: ExpoConfig = {
  name: "VIBIN",
  slug: "vibin",
  version: "1.0.0",
  scheme: "vibin",
  orientation: "portrait",
  userInterfaceStyle: "light",
  icon: "./assets/icon.png",
  splash: {
    image: "./assets/splash.png",
    resizeMode: "contain",
    backgroundColor: "#101426",
  },
  assetBundlePatterns: ["**/*"],
  runtimeVersion: { policy: "appVersion" },
  updates: { fallbackToCacheTimeout: 0 },
  // Minimal — kept only so Expo Go / `expo start` work in local dev.
  ios: { bundleIdentifier: "be.vibin.app", supportsTablet: false },
  android: {
    package: "be.vibin.app",
    versionCode: 1,
    // Only what the app actually uses. INTERNET is implicit. No background
    // location, no contacts, no ad ID.
    permissions: [
      "ACCESS_COARSE_LOCATION",
      "ACCESS_FINE_LOCATION",
      "CAMERA",
      "READ_CALENDAR",
      "WRITE_CALENDAR",
      "POST_NOTIFICATIONS",
    ],
    blockedPermissions: ["com.google.android.gms.permission.AD_ID"],
    adaptiveIcon: {
      foregroundImage: "./assets/adaptive-icon.png",
      backgroundColor: "#101426",
    },
    // Android App Links: verified on install via
    // https://vibin.be/.well-known/assetlinks.json (served by the Worker).
    intentFilters: [
      {
        action: "VIEW",
        autoVerify: true,
        data: [
          { scheme: "https", host: WEB_ORIGIN.replace("https://", ""), pathPrefix: "/join" },
          { scheme: "https", host: WEB_ORIGIN.replace("https://", ""), pathPrefix: "/reset-password" },
          { scheme: "https", host: WEB_ORIGIN.replace("https://", ""), pathPrefix: "/verify-email" },
        ],
        category: ["BROWSABLE", "DEFAULT"],
      },
    ],
  },
  web: { bundler: "metro", output: "single", favicon: "./assets/favicon.png" },
  plugins: [
    "expo-router",
    "expo-secure-store",
    [
      "expo-splash-screen",
      { backgroundColor: "#101426", image: "./assets/splash.png", imageWidth: 180 },
    ],
    [
      "expo-notifications",
      { icon: "./assets/notification-icon.png", color: "#3155FF" },
    ],
  ],
  experiments: { typedRoutes: false },
  extra: {
    apiBase: API_BASE,
    webOrigin: WEB_ORIGIN,
    eas: { projectId: "00000000-0000-0000-0000-000000000000" },
  },
};

export default config;
