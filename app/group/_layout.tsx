import { Redirect, Stack } from "expo-router";
import { useAuth } from "@/auth/AuthContext";
import { colors } from "@/theme";

export default function GroupLayout() {
  const { user, loading } = useAuth();
  if (!loading && !user) return <Redirect href="/(auth)/landing" />;
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.paper.DEFAULT },
        headerTintColor: colors.navy.DEFAULT,
        headerTitleStyle: { fontWeight: "800" },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.paper.DEFAULT },
      }}
    >
      <Stack.Screen name="new" options={{ title: "New group", presentation: "modal" }} />
      <Stack.Screen name="[id]/index" options={{ title: "Group" }} />
      <Stack.Screen name="[id]/configure" options={{ title: "Set the vibe" }} />
      <Stack.Screen name="[id]/swipe" options={{ headerShown: false }} />
      <Stack.Screen name="[id]/date" options={{ title: "Pick a date" }} />
      <Stack.Screen name="[id]/plan" options={{ title: "The plan" }} />
      <Stack.Screen name="[id]/chat" options={{ title: "Group chat" }} />
    </Stack>
  );
}
