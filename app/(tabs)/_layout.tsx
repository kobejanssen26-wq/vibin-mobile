import { Redirect, Tabs } from "expo-router";
import { Text } from "react-native";
import { useAuth } from "@/auth/AuthContext";
import { colors } from "@/theme";

function TabIcon({ glyph, color }: { glyph: string; color: string }) {
  return <Text style={{ fontSize: 22, color }}>{glyph}</Text>;
}
const icon = (glyph: string) =>
  function Icon({ color }: { color: string }) {
    return <TabIcon glyph={glyph} color={color} />;
  };

export default function TabsLayout() {
  const { user, loading } = useAuth();
  if (!loading && !user) return <Redirect href="/(auth)/landing" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brand[500],
        tabBarInactiveTintColor: colors.navy[400],
        tabBarStyle: {
          backgroundColor: colors.paper.card,
          borderTopColor: colors.paper.line,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Groups", tabBarIcon: icon("👥") }} />
      <Tabs.Screen name="plans" options={{ title: "Plans", tabBarIcon: icon("📅") }} />
      <Tabs.Screen name="profile" options={{ title: "Profile", tabBarIcon: icon("🙂") }} />
    </Tabs>
  );
}
