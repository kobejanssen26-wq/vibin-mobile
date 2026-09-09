import { Image, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { Button, Screen, Text } from "@/components/ui";
import { colors, space } from "@/theme";

export default function Landing() {
  const r = useRouter();
  return (
    <Screen scroll={false}>
      <View style={s.wrap}>
        <View style={{ alignItems: "center", gap: space(3) }}>
          <Image source={require("../../assets/icon.png")} style={s.logo} />
          <Text variant="hero" style={{ textAlign: "center" }}>
            Find your vibe.{"\n"}
            <Text variant="hero" style={{ color: colors.brand[500] }}>Make a plan.</Text>
          </Text>
          <Text variant="muted" style={{ textAlign: "center", maxWidth: 300 }}>
            Your group swipes on real activities. It only matches when everyone's
            in. Then VIBIN locks the time and the booking.
          </Text>
        </View>

        <View style={{ gap: space(3), width: "100%" }}>
          <Button title="Create a group" onPress={() => r.push("/(auth)/signup")} />
          <Button title="I have an account" kind="outline" onPress={() => r.push("/(auth)/login")} />
          <Text variant="muted" style={{ textAlign: "center", fontSize: 12 }}>
            Free to use. No card. Built in the EU.
          </Text>
        </View>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, justifyContent: "space-between", paddingVertical: space(12), alignItems: "center", gap: space(8) },
  logo: { width: 64, height: 64, borderRadius: 16 },
});
