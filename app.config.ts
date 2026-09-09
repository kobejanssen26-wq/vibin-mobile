import type { ExpoConfig } from "expo/config";

/**
 * VIBIN — iOS + Android app config.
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
  ios: {
    bundleIdentifier: "be.vibin.app",
    buildNumber: "1",
    supportsTablet: true,
    associatedDomains: [`applinks:${WEB_ORIGIN.replace("https://", "")}`],
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
      NSLocationWhenInUseUsageDescription:
        "VIBIN uses your location once to centre the activity radius on where you are. You can also type a city instead.",
      NSCameraUsageDescription:
        "Take a photo for your VIBIN profile.",
      NSPhotoLibraryUsageDescription:
        "Choose a photo for your VIBIN profile.",
      NSCalendarsUsageDescription:
        "Add a planned VIBIN activity to your calendar.",
    },
  },
  android: {
    package: "be.vibin.app",
    versionCode: 1,
    adaptiveIcon: {
      foregroundImage: "./assets/adaptive-icon.png",
      backgroundColor: "#101426",
    },
    permissions: [
      "ACCESS_COARSE_LOCATION",
      "ACCESS_FINE_LOCATION",
      "CAMERA",
      "READ_CALENDAR",
      "WRITE_CALENDAR",
    ],
    intentFilters: [
      {
        action: "VIEW",
        autoVerify: true,
        data: [{ scheme: "https", host: WEB_ORIGIN.replace("https://", "") }],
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
