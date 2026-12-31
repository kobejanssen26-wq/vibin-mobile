/**
 * The link between the website (inside the app) and the phone.
 * The website side lives in the Vibin repo: src/client/lib/native.ts.
 *
 * website -> app: window.ReactNativeWebView.postMessage(JSON)
 * app -> website: a "vibin-app" event carrying { id, ...answer }
 */
import { Platform, Share } from "react-native";
import Constants from "expo-constants";
import * as Device from "expo-device";
import { File, Paths } from "expo-file-system";
import * as Notifications from "expo-notifications";
import * as Sharing from "expo-sharing";

type Answer = { state: "on" | "off" | "blocked" | "unsupported"; token?: string; platform?: "ios" | "android"; deviceName?: string };

export type WebMessage =
  | { type: "push"; id: string; ask: boolean }
  | { type: "share"; title?: string; text?: string; url?: string }
  | { type: "file"; name: string; mime: string; content: string };

/** Runs in the page before the website's own code. */
export const BEFORE_LOAD = `
  window.VibinApp = { platform: "${Platform.OS}" };
  if (!navigator.share) {
    navigator.share = function (d) {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: "share", title: d && d.title, text: d && d.text, url: d && d.url }));
      return Promise.resolve();
    };
  }
  true;
`;

export const answerScript = (id: string, answer: object) =>
  `window.dispatchEvent(new CustomEvent("vibin-app", { detail: ${JSON.stringify({ id, ...answer })} })); true;`;

export async function push(ask: boolean): Promise<Answer> {
  try {
    if (!Device.isDevice) return { state: "unsupported" };
    if (Platform.OS === "android") {
      // Android 13+ only shows the permission question once a channel exists
      await Notifications.setNotificationChannelAsync("default", { name: "VIBIN", importance: Notifications.AndroidImportance.HIGH, lightColor: "#3155FF" });
    }
    let permission = await Notifications.getPermissionsAsync();
    if (!permission.granted && ask && permission.canAskAgain) permission = await Notifications.requestPermissionsAsync();
    if (!permission.granted) return { state: permission.canAskAgain && !ask ? "off" : "blocked" };
    const projectId: string | undefined = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
    const { data: token } = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
    return { state: "on", token, platform: Platform.OS === "ios" ? "ios" : "android", deviceName: Device.deviceName ?? undefined };
  } catch {
    return { state: "unsupported" };
  }
}

export async function share(m: { title?: string; text?: string; url?: string }): Promise<void> {
  const message = [m.text, m.url].filter(Boolean).join("\n") || m.title || "";
  if (message) await Share.share({ title: m.title, message }).catch(() => {});
}

/** A download from the website (calendar file, "my data"): save it, then let the person choose where it goes. */
export async function saveFile(m: { name: string; mime: string; content: string }): Promise<void> {
  const file = new File(Paths.cache, m.name.replace(/[^\w.-]+/g, "_"));
  file.create({ overwrite: true });
  file.write(m.content);
  await Sharing.shareAsync(file.uri, { mimeType: m.mime });
}
