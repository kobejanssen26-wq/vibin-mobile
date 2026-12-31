/**
 * VIBIN app: the website vibin.be in a phone app, so both are always the same. What a browser cannot do
 * (or does badly inside an app) is added here: notifications, sharing, saving files, links, the back button.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { BackHandler, KeyboardAvoidingView, Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import * as Notifications from "expo-notifications";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { WebView, type WebViewMessageEvent } from "react-native-webview";
import { answerScript, BEFORE_LOAD, push, saveFile, share, type WebMessage } from "./bridge";
import { fromLink, HOME, isOurs, openOutside, SITE } from "./links";

void SplashScreen.preventAutoHideAsync();

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

const dutch = Intl.DateTimeFormat().resolvedOptions().locale.startsWith("nl");
const OFFLINE = dutch
  ? { title: "Geen verbinding", text: "Controleer je internet en probeer opnieuw.", retry: "Opnieuw proberen" }
  : { title: "No connection", text: "Check your internet and try again.", retry: "Try again" };

/** The page a tapped notification belongs to. */
function notificationUrl(response: Notifications.NotificationResponse): string {
  const data = response.notification.request.content.data as { url?: unknown; groupId?: unknown } | undefined;
  if (typeof data?.url === "string" && data.url.startsWith("/") && !data.url.startsWith("//")) return SITE + data.url;
  if (typeof data?.groupId === "string") return `${SITE}/groups/${encodeURIComponent(data.groupId)}`;
  return HOME;
}

export default function App() {
  const web = useRef<WebView<object>>(null);
  const canGoBack = useRef(false);
  const current = useRef(HOME);
  // a new `key` draws a fresh browser at `url`
  const [screen, setScreen] = useState<{ url: string; key: number } | null>(null);
  const [offline, setOffline] = useState(false);

  const go = useCallback((url: string) => {
    current.current = url;
    setOffline(false);
    setScreen((s) => ({ url, key: (s?.key ?? 0) + 1 }));
  }, []);

  useEffect(() => {
    // the app may have been opened by a link or a notification: start there
    void (async () => {
      const tapped = await Notifications.getLastNotificationResponseAsync().catch(() => null);
      const link = await Linking.getInitialURL().catch(() => null);
      go((tapped ? notificationUrl(tapped) : link ? fromLink(link) : null) ?? HOME);
    })();
    const links = Linking.addEventListener("url", ({ url }) => {
      const target = fromLink(url);
      if (target) go(target);
    });
    const taps = Notifications.addNotificationResponseReceivedListener((r) => go(notificationUrl(r)));
    return () => {
      links.remove();
      taps.remove();
    };
  }, [go]);

  useEffect(() => {
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!canGoBack.current) return false;
      web.current?.goBack();
      return true;
    });
    return () => back.remove();
  }, []);

  const onMessage = useCallback(async (e: WebViewMessageEvent) => {
    if (!isOurs(e.nativeEvent.url)) return;
    let m: WebMessage;
    try {
      m = JSON.parse(e.nativeEvent.data) as WebMessage;
    } catch {
      return;
    }
    if (m.type === "push") web.current?.injectJavaScript(answerScript(m.id, await push(m.ask)));
    else if (m.type === "share") await share(m);
    else if (m.type === "file") await saveFile(m).catch(() => {});
  }, []);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <StatusBar style="dark" />
        {/* Android does not make room for the keyboard by itself */}
        <KeyboardAvoidingView style={styles.fill} behavior="padding" enabled={Platform.OS === "android"}>
          {screen && (
            <WebView<object>
              key={screen.key}
              ref={web}
              source={{ uri: screen.url }}
              style={styles.fill}
              applicationNameForUserAgent="VibinApp/1.0"
              originWhitelist={["*"]}
              injectedJavaScriptBeforeContentLoaded={BEFORE_LOAD}
              sharedCookiesEnabled
              allowsBackForwardNavigationGestures
              allowsInlineMediaPlayback
              setSupportMultipleWindows
              onShouldStartLoadWithRequest={(req) => {
                if (isOurs(req.url) || req.url === "about:blank") return true;
                openOutside(req.url);
                return false;
              }}
              onOpenWindow={(e) => openOutside(e.nativeEvent.targetUrl)}
              onMessage={onMessage}
              onNavigationStateChange={(nav) => {
                canGoBack.current = nav.canGoBack;
                if (isOurs(nav.url)) current.current = nav.url;
              }}
              onLoadEnd={() => void SplashScreen.hideAsync()}
              onError={() => setOffline(true)}
              // the phone threw the page away to save memory: draw it again
              onContentProcessDidTerminate={() => go(current.current)}
              onRenderProcessGone={() => go(current.current)}
            />
          )}
          {offline && (
            <View style={styles.offline}>
              <Text style={styles.title}>{OFFLINE.title}</Text>
              <Text style={styles.text}>{OFFLINE.text}</Text>
              <Pressable accessibilityRole="button" style={styles.button} onPress={() => go(current.current)}>
                <Text style={styles.buttonText}>{OFFLINE.retry}</Text>
              </Pressable>
            </View>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f7f8fc" },
  fill: { flex: 1, backgroundColor: "#f7f8fc" },
  offline: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center", padding: 32, gap: 12, backgroundColor: "#f7f8fc" },
  title: { fontSize: 22, fontWeight: "800", color: "#101426" },
  text: { fontSize: 15, textAlign: "center", color: "#4a5068" },
  button: { marginTop: 8, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 14, backgroundColor: "#3155ff" },
  buttonText: { color: "#ffffff", fontWeight: "700", fontSize: 16 },
});
