import { useState } from "react";
import { Alert, Linking, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Constants from "expo-constants";
import { Avatar, Button, Card, Field, Text } from "@/components/ui";
import { useAuth } from "@/auth/AuthContext";
import { api, ApiError } from "@/api/client";
import { colors, space } from "@/theme";
import type { Me } from "@/api/types";

const WEB = (Constants.expoConfig?.extra?.webOrigin as string) ?? "https://vibin.be";

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const [form, setForm] = useState({
    displayName: user?.displayName ?? "",
    locationLabel: user?.locationLabel ?? "",
    bio: user?.bio ?? "",
  });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  if (!user) return null;

  const save = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const { user: u } = await api<{ user: Me }>("/me", {
        method: "PATCH",
        body: {
          displayName: form.displayName.trim(),
          locationLabel: form.locationLabel.trim() || null,
          bio: form.bio.trim() || null,
        },
      });
      setUser(u);
      setMsg("Saved.");
    } catch (e) {
      setMsg(e instanceof ApiError ? e.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = () =>
    Alert.alert(
      "Delete account?",
      "This permanently removes your profile, memberships, votes and messages. Do it from the web app where you can confirm with your password.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Open web", onPress: () => Linking.openURL(`${WEB}/settings`) },
      ],
    );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper.DEFAULT }} edges={["top"]}>
      <ScrollView contentContainerStyle={{ padding: space(5), gap: space(4) }}>
        <Text variant="title">Profile</Text>

        <Card>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space(3) }}>
            <Avatar name={user.displayName} url={user.avatarUrl} size={56} />
            <View style={{ flex: 1 }}>
              <Text variant="h2">{user.displayName}</Text>
              <Text variant="muted">{user.email}</Text>
            </View>
          </View>
        </Card>

        <Card style={{ gap: space(4) }}>
          <Field label="Name" value={form.displayName} onChangeText={(v) => setForm({ ...form, displayName: v })} />
          <Field label="Location" value={form.locationLabel} onChangeText={(v) => setForm({ ...form, locationLabel: v })} placeholder="Antwerpen" />
          <Field label="Bio" value={form.bio} onChangeText={(v) => setForm({ ...form, bio: v })} multiline />
          {msg ? <Text variant="muted">{msg}</Text> : null}
          <Button title="Save changes" onPress={save} loading={busy} />
        </Card>

        <Card style={{ gap: space(2) }}>
          <Text variant="label">Notifications, privacy & data</Text>
          <Button title="Open account settings on the web" kind="outline" onPress={() => Linking.openURL(`${WEB}/settings`)} />
        </Card>

        <View style={{ gap: space(2) }}>
          <Button title="Log out" kind="ghost" onPress={logout} />
          <Button title="Delete account" kind="ghost" onPress={confirmDelete} style={{ opacity: 0.8 }} />
        </View>

        <Text variant="muted" style={{ textAlign: "center", fontSize: 12 }}>
          VIBIN v{Constants.expoConfig?.version ?? "1.0.0"}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
