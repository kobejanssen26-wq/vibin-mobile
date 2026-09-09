import { useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Button, Field, Screen, Text } from "@/components/ui";
import { api, ApiError } from "@/api/client";
import { colors, space } from "@/theme";

/** Opened from a password-reset email link (https://vibin.be/reset-password?token=…). */
export default function ResetPassword() {
  const { token } = useLocalSearchParams<{ token?: string }>();
  const r = useRouter();
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async () => {
    setBusy(true);
    setErr(null);
    try {
      await api("/auth/reset", { method: "POST", body: { token, password }, auth: false });
      setDone(true);
      setTimeout(() => r.replace("/(auth)/login"), 1200);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Could not reset.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <View style={{ gap: space(5), paddingTop: space(8) }}>
        <Text variant="title">Choose a new password</Text>
        {!token ? (
          <Text style={{ color: colors.danger[600] }}>This link is missing its token. Request a new one from the app.</Text>
        ) : done ? (
          <Text variant="muted">Password updated. Taking you to log in…</Text>
        ) : (
          <View style={{ gap: space(4) }}>
            <Field label="New password" secureTextEntry value={password} onChangeText={setPassword} textContentType="newPassword" />
            {err ? <Text style={{ color: colors.danger[600] }}>{err}</Text> : null}
            <Button title="Update password" onPress={submit} loading={busy} disabled={password.length < 10} />
          </View>
        )}
      </View>
    </Screen>
  );
}
