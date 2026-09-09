import { useState } from "react";
import { Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { Button, Field, Screen, Text } from "@/components/ui";
import { api, ApiError } from "@/api/client";
import { colors, radius, space } from "@/theme";
import type { GroupDTO } from "@/api/types";

const IDEAS = ["Weekend with the crew", "Family day out", "Date night", "Holiday plans", "Team outing"];

export default function NewGroup() {
  const r = useRouter();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    setErr(null);
    try {
      const { group } = await api<{ group: GroupDTO }>("/groups", {
        method: "POST",
        body: { name: name.trim() },
      });
      r.replace(`/group/${group.id}/configure`);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Could not create group.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <View style={{ gap: space(5), paddingTop: space(4) }}>
        <View style={{ gap: space(1) }}>
          <Text variant="title">Name your group</Text>
          <Text variant="muted">You can change this later. Next you'll set what, where and when.</Text>
        </View>
        <Field label="Group name" placeholder="Weekend with the crew" value={name} onChangeText={setName} autoFocus />
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space(2) }}>
          {IDEAS.map((i) => (
            <Pressable
              key={i}
              onPress={() => setName(i)}
              style={{ borderWidth: 1, borderColor: colors.paper.line, borderRadius: radius.pill, paddingHorizontal: space(3), paddingVertical: space(1.5), backgroundColor: colors.white }}
            >
              <Text style={{ fontSize: 13, fontWeight: "600" }}>{i}</Text>
            </Pressable>
          ))}
        </View>
        {err ? <Text style={{ color: colors.danger[600] }}>{err}</Text> : null}
        <Button title="Create group" onPress={submit} loading={busy} disabled={name.trim().length < 2} />
      </View>
    </Screen>
  );
}
