import { Platform } from "react-native";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import { api } from "@/api/client";

/**
 * Ask for push permission at a sensible moment (call this after the first
 * successful sign-in, not at cold start), get the Expo token, and register it
 * with the backend. Safe to call repeatedly — the backend upsert is idempotent.
 * Returns the token, or null if unavailable / denied.
 */
export async function registerPushToken(): Promise<string | null> {
  if (!Device.isDevice) return null; // no push on simulators/emulators

  const existing = await Notifications.getPermissionsAsync();
  let status = existing.status;
  if (status !== "granted") {
    status = (await Notifications.requestPermissionsAsync()).status;
  }
  if (status !== "granted") return null;

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "VIBIN",
      importance: Notifications.AndroidImportance.HIGH,
      lightColor: "#3155FF",
    });
  }

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    Constants.easConfig?.projectId;
  try {
    const { data: token } = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined,
    );
    await api("/me/push-tokens", {
      method: "POST",
      body: {
        token,
        platform: Platform.OS === "ios" ? "ios" : "android",
        deviceName: Device.deviceName ?? undefined,
      },
    });
    return token;
  } catch {
    return null;
  }
}

/** Drop this device's token (on sign-out). */
export async function unregisterPushToken(): Promise<void> {
  try {
    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ??
      Constants.easConfig?.projectId;
    const { data: token } = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined,
    );
    await api("/me/push-tokens", { method: "DELETE", body: { token } });
  } catch {
    // best-effort
  }
}

/** How a notification is presented while the app is foregrounded. */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true, // legacy field name (SDK < 52); harmless if ignored
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});
