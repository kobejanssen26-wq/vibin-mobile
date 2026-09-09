import { Alert, Share, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Avatar, Button, Card, EmptyState, ErrorView, Loading, Screen, Text } from "@/components/ui";
import { useResource } from "@/lib/useResource";
import { api } from "@/api/client";
import { colors, radius, space } from "@/theme";
import { plural } from "@/lib/format";
import type { GroupDTO, MatchDTO } from "@/api/types";

const CTA: Record<string, { title: string; label: string; to: (id: string) => string }> = {
  configuring: { title: "Finish setup", label: "Configure group", to: (id) => `/group/${id}/configure` },
  swiping: { title: "Swiping is on", label: "Continue swiping", to: (id) => `/group/${id}/swipe` },
  date_matching: { title: "Pick a date", label: "Vote on dates", to: (id) => `/group/${id}/date` },
  planned: { title: "It's a plan 🎉", label: "View the plan", to: (id) => `/group/${id}/plan` },
};

export default function GroupHome() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const r = useRouter();
  const g = useResource<{ group: GroupDTO }>(`/groups/${id}`, { pollMs: 8000 });
  const m = useResource<{ matches: MatchDTO[] }>(`/groups/${id}/matches`, { pollMs: 12000 });

  if (g.loading && !g.data) return <Screen scroll={false}><Loading /></Screen>;
  if (g.error && !g.data) return <Screen scroll={false}><ErrorView message={g.error} onRetry={g.reload} /></Screen>;
  const group = g.data!.group;
  const cta = CTA[group.status];

  const invite = async () => {
    if (!group.inviteUrl) return;
    await Share.share({ message: `Join my VIBIN group "${group.name}": ${group.inviteUrl}` });
  };

  const leave = () =>
    Alert.alert("Leave this group?", "You'll stop counting toward matches.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Leave",
        style: "destructive",
        onPress: async () => {
          await api(`/groups/${id}/leave`, { method: "POST", body: {} }).catch(() => {});
          r.replace("/(tabs)");
        },
      },
    ]);

  return (
    <Screen>
      <View style={{ gap: space(4) }}>
        <View>
          <Text variant="title">{group.name}</Text>
          <Text variant="muted">
            {plural(group.activeMemberCount, "active member")} ·{" "}
            {group.settings?.dateKnown ? "date set" : "date to decide"}
          </Text>
        </View>

        {cta ? (
          <Card style={{ backgroundColor: colors.navy.DEFAULT, borderColor: colors.navy.DEFAULT }}>
            <Text style={{ color: colors.lime[400], fontWeight: "700", fontSize: 12, letterSpacing: 1 }}>NEXT STEP</Text>
            <Text style={{ color: "#fff", fontWeight: "800", fontSize: 18, marginTop: space(1) }}>{cta.title}</Text>
            <Button title={cta.label} kind="lime" onPress={() => r.push(cta.to(id!))} style={{ marginTop: space(3) }} />
          </Card>
        ) : null}

        {group.inviteCode ? (
          <Card style={{ gap: space(2) }}>
            <Text variant="label">Invite your crew</Text>
            <Text style={{ fontSize: 28, fontWeight: "800", letterSpacing: 6, textAlign: "center", color: colors.navy.DEFAULT }}>
              {group.inviteCode}
            </Text>
            <Button title="Share invite link" onPress={invite} kind="outline" />
          </Card>
        ) : null}

        <View>
          <Text variant="label" style={{ marginBottom: space(2) }}>Crew · {group.members.length}</Text>
          <Card style={{ padding: 0 }}>
            {group.members.map((mem, i) => (
              <View
                key={mem.id}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: space(3),
                  padding: space(3.5),
                  borderTopWidth: i === 0 ? 0 : 1,
                  borderTopColor: colors.paper.line,
                }}
              >
                <Avatar name={mem.displayName} url={mem.avatarUrl} size={36} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: "600" }}>
                    {mem.displayName}{mem.isYou ? " (you)" : ""}
                  </Text>
                  <Text variant="muted" style={{ fontSize: 12 }}>
                    {mem.role === "creator" ? "Creator" : "Member"}
                    {mem.status !== "active" ? ` · ${mem.status}` : ""}
                  </Text>
                </View>
              </View>
            ))}
          </Card>
        </View>

        <View>
          <Text variant="label" style={{ marginBottom: space(2) }}>
            Matches{m.data ? ` · ${m.data.matches.length}` : ""}
          </Text>
          {m.data?.matches.length ? (
            <Card style={{ padding: 0 }}>
              {m.data.matches.map((mt, i) => (
                <View
                  key={mt.id}
                  style={{ flexDirection: "row", alignItems: "center", gap: space(3), padding: space(3.5), borderTopWidth: i === 0 ? 0 : 1, borderTopColor: colors.paper.line }}
                >
                  <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: colors.brand[50], alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontSize: 18 }}>{mt.activity.categoryIcon}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: "600" }} numberOfLines={1}>{mt.activity.title}</Text>
                    <Text variant="muted" style={{ fontSize: 12 }}>
                      {mt.status === "complete" ? "Planned" : mt.needsDateMatch ? "Needs a date" : "Matched"}
                    </Text>
                  </View>
                  {mt.needsDateMatch ? (
                    <Button title="Vote" kind="outline" onPress={() => r.push(`/group/${id}/date`)} style={{ minHeight: 34, paddingHorizontal: space(3) }} />
                  ) : null}
                </View>
              ))}
            </Card>
          ) : (
            <EmptyState title="No matches yet" message="Keep swiping. It only counts when everyone likes the same thing." />
          )}
        </View>

        <View style={{ flexDirection: "row", gap: space(2) }}>
          <Button title="Group chat" kind="outline" onPress={() => r.push(`/group/${id}/chat`)} style={{ flex: 1 }} />
          <Button title="Leave" kind="ghost" onPress={leave} />
        </View>

        <View style={{ height: space(6), borderRadius: radius.md }} />
      </View>
    </Screen>
  );
}
