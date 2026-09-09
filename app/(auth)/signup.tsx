import { useState } from "react";
import { KeyboardAvoidingView, Platform, View } from "react-native";
import { Link, useRouter } from "expo-router";
import { Button, Field, Screen, Text } from "@/components/ui";
import { useAuth } from "@/auth/AuthContext";
import { ApiError } from "@/api/client";
import { colors, space } from "@/theme";

export default function Signup() {
  const { signup } = useAuth();
  const r = useRouter();
  const [displayName, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setErr(null);
    try {
      await signup({ displayName: displayName.trim(), email: email.trim(), password });
      r.replace("/(tabs)");
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Could not create account.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={{ gap: space(6), paddingTop: space(6) }}>
          <View style={{ gap: space(1) }}>
            <Text variant="title">Create your account</Text>
            <Text variant="muted">One account, unlimited groups.</Text>
          </View>
          <View style={{ gap: space(4) }}>
            <Field label="Your name" value={displayName} onChangeText={setName} autoComplete="name" textContentType="name" />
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
              hint="At least 10 characters."
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="new-password"
              textContentType="newPassword"
            />
            {err ? <Text style={{ color: colors.danger[600] }}>{err}</Text> : null}
            <Button title="Create account" onPress={submit} loading={busy} />
            <Text variant="muted" style={{ textAlign: "center", fontSize: 12 }}>
              By continuing you agree to our Terms and Privacy Policy.
            </Text>
          </View>
          <Text variant="muted" style={{ textAlign: "center" }}>
            Already have one?{" "}
            <Link href="/(auth)/login" style={{ color: colors.brand[600], fontWeight: "700" }}>
              Log in
            </Link>
          </Text>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
