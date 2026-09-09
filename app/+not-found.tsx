import { Link } from "expo-router";
import { View } from "react-native";
import { Screen, Text } from "@/components/ui";
import { colors, space } from "@/theme";

export default function NotFound() {
  return (
    <Screen scroll={false}>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: space(2) }}>
        <Text style={{ fontSize: 44 }}>🤷</Text>
        <Text variant="h2">Nothing here</Text>
        <Text variant="muted">This screen doesn't exist.</Text>
        <Link href="/" style={{ marginTop: space(3), color: colors.brand[600], fontWeight: "700" }}>
          Back to VIBIN
        </Link>
      </View>
    </Screen>
  );
}
