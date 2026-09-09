import { useState } from "react";
import { View } from "react-native";
import { Link } from "expo-router";
import { Button, Field, Screen, Text } from "@/components/ui";
import { api } from "@/api/client";
import { colors, space } from "@/theme";

export default function Forgot() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      await api("/auth/request-reset", { method: "POST", body: { email: email.trim() }, auth: false });
      setSent(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <View style={{ gap: space(6), paddingTop: space(6) }}>
        <View style={{ gap: space(1) }}>
          <Text variant="title">Reset your password</Text>
          <Text variant="muted">We'll email you a link to set a new one.</Text>
        </View>
        {sent ? (
          <Text variant="muted">
            If an account exists for {email}, a reset link is on its way. Check
            your inbox (and spam). The link expires in an hour.
          </Text>
        ) : (
          <View style={{ gap: space(4) }}>
            <Field
              label="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />
            <Button title="Send reset link" onPress={submit} loading={busy} />
          </View>
        )}
        <Link href="/(auth)/login" style={{ textAlign: "center", color: colors.brand[600], fontWeight: "700" }}>
          Back to log in
        </Link>
      </View>
    </Screen>
  );
}
