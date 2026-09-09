import { useState } from "react";
import { KeyboardAvoidingView, Platform, View } from "react-native";
import { Link, useRouter } from "expo-router";
import { Button, Field, Screen, Text } from "@/components/ui";
import { useAuth } from "@/auth/AuthContext";
import { ApiError } from "@/api/client";
import { colors, space } from "@/theme";

export default function Login() {
  const { login } = useAuth();
  const r = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setErr(null);
    try {
      await login({ email: email.trim(), password });
      r.replace("/(tabs)");
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={{ gap: space(6), paddingTop: space(6) }}>
          <View style={{ gap: space(1) }}>
            <Text variant="title">Welcome back</Text>
            <Text variant="muted">Log in to keep planning with your group.</Text>
          </View>
          <View style={{ gap: space(4) }}>
            <Field
              label="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              textContentType="emailAddress"
            />
            <Field
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="current-password"
              textContentType="password"
            />
            {err ? <Text style={{ color: colors.danger[600] }}>{err}</Text> : null}
            <Button title="Log in" onPress={submit} loading={busy} />
            <Link href="/(auth)/forgot" style={{ textAlign: "center", color: colors.navy[400] }}>
              Forgot your password?
            </Link>
          </View>
          <Text variant="muted" style={{ textAlign: "center" }}>
            New here?{" "}
            <Link href="/(auth)/signup" style={{ color: colors.brand[600], fontWeight: "700" }}>
              Create an account
            </Link>
          </Text>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
