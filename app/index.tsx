import { Redirect } from "expo-router";
import { View } from "react-native";
import { useAuth } from "@/auth/AuthContext";
import { colors } from "@/theme";

export default function Index() {
  const { user, loading } = useAuth();
  // Splash is still up while loading; render nothing on the paper ground.
  if (loading) return <View style={{ flex: 1, backgroundColor: colors.paper.DEFAULT }} />;
  return <Redirect href={user ? "/(tabs)" : "/(auth)/landing"} />;
}
