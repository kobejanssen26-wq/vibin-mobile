/** Which addresses stay inside the app, and which leave it. */
import { Linking } from "react-native";
import * as WebBrowser from "expo-web-browser";

export const SITE = "https://vibin.be";
export const HOME = `${SITE}/app`;

export const isOurs = (url: string) => /^https:\/\/(www\.)?vibin\.be([/?#]|$)/i.test(url);

/** A link that opened the app (https://vibin.be/... or vibin://...) as an address for the screen; null when it is not ours. */
export function fromLink(url: string): string | null {
  if (isOurs(url)) return url;
  const m = url.match(/^vibin:\/\/\/?(.*)$/i);
  return m ? `${SITE}/${m[1]}` : null;
}

export function openOutside(url: string): void {
  // only kinds of address a phone can safely hand to another app
  if (!/^(https?|mailto|tel|sms|whatsapp|geo|maps):/i.test(url)) return;
  const inAppBrowser = /^https?:/i.test(url) && !/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(url);
  void (inAppBrowser ? WebBrowser.openBrowserAsync(url) : Linking.openURL(url)).catch(() => {});
}
