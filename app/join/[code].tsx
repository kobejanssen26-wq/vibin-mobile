import { useEffect, useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Button, Loading, Screen, Text } from "@/components/ui";
import { useAuth } from "@/auth/AuthContext";
import { api, ApiError } from "@/api/client";
import { space } from "@/theme";
import type { GroupDTO } from "@/api/types";

/**
 * Invite deep-link target. Reached from:
 *  - vibin:// join/<code>  (custom scheme)
 *  - https://vibin.be/join/<code>  (universal / app link)
 * If the user isn't signed in yet we send them to auth first and remember the code.
 */
export default function Join() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const { user, loading: authLoading } = useAuth();
  const r = useRouter();
  const [preview, setPreview] = useState<{ groupName: string; memberCount: number; alreadyMember: boolean } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      r.replace({ pathname: "/(auth)/landing", params: { next: `join/${code}` } });
      return;
    }
    api<{ invite: { groupName: string; memberCount: number; alreadyMember: boolean } }>(`/invites/${code}`)
      .then(({ invite }) => setPreview(invite))
      .catch((e) => setErr(e instanceof ApiError ? e.message : "This invite isn't valid."));
  }, [authLoading, user, code, r]);

  const join = async () => {
    setBusy(true);
    try {
      const { group } = await api<{ group: GroupDTO }>(`/invites/${code}/join`, { method: "POST", body: {} });
      r.replace(`/group/${group.id}`);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Could not join.");
      setBusy(false);
    }
  };

  if (err) {
    return (
      <Screen scroll={false}>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: space(3), padding: space(6) }}>
          <Text variant="h2">Invite problem</Text>
          <Text variant="muted" style={{ textAlign: "center" }}>{err}</Text>
          <Button title="Go to VIBIN" onPress={() => r.replace("/(tabs)")} />
        </View>
      </Screen>
    );
  }
  if (!preview) return <Screen scroll={false}><Loading label="Checking your invite…" /></Screen>;

  return (
    <Screen scroll={false}>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: space(2), padding: space(6) }}>
        <Text style={{ fontSize: 44 }}>🎟️</Text>
        <Text variant="muted">You're invited to</Text>
        <Text variant="title" style={{ textAlign: "center" }}>{preview.groupName}</Text>
        <Text variant="muted">{preview.memberCount} member{preview.memberCount === 1 ? "" : "s"} so far</Text>
        <Button
          title={preview.alreadyMember ? "Open group" : "Join group"}
          onPress={join}
          loading={busy}
          style={{ marginTop: space(4), alignSelf: "stretch" }}
        />
      </View>
    </Screen>
  );
}
