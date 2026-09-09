import { Pressable, RefreshControl, ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Card, EmptyState, ErrorView, Loading, Pill, Text } from "@/components/ui";
import { useResource } from "@/lib/useResource";
import { formatWhen, plural } from "@/lib/format";
import { colors, radius, space } from "@/theme";
import type { GroupSummary } from "@/api/types";

const STATUS: Record<string, { label: string; tone: "amber" | "brand" | "lime" | "slate" }> = {
  configuring: { label: "Setting up", tone: "amber" },
  swiping: { label: "Swiping", tone: "brand" },
  date_matching: { label: "Picking a date", tone: "brand" },
  planned: { label: "Planned", tone: "lime" },
  archived: { label: "Archived", tone: "slate" },
};

export default function Groups() {
  const r = useRouter();
  const { data, loading, error, reload } = useResource<{ groups: GroupSummary[] }>(
    "/groups",
    { pollMs: 12000 },
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper.DEFAULT }} edges={["top"]}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: space(5), paddingBottom: space(3) }}>
        <Text variant="title">Your groups</Text>
        <Button title="＋ New" onPress={() => r.push("/group/new")} style={{ minHeight: 40, paddingHorizontal: space(4) }} />
      </View>

      {loading && !data ? (
        <Loading label="Loading your groups…" />
      ) : error && !data ? (
        <ErrorView message={error} onRetry={reload} />
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: space(5), paddingTop: 0, gap: space(3) }}
          refreshControl={<RefreshControl refreshing={false} onRefresh={reload} tintColor={colors.brand[500]} />}
        >
          {(data?.groups ?? []).length === 0 ? (
            <EmptyState
              emoji="👋"
              title="Nothing planned yet"
              message="Start a group, add your friends, and swipe on what to do together."
              action={<Button title="Create your first group" onPress={() => r.push("/group/new")} />}
            />
          ) : (
            data!.groups.map((g) => {
              const st = STATUS[g.status] ?? STATUS.configuring!;
              const pct = g.progress && g.progress.total > 1
                ? Math.round((g.progress.voted / g.progress.total) * 100)
                : null;
              return (
                <Pressable key={g.id} onPress={() => r.push(`/group/${g.id}`)}>
                  <Card>
                    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: space(3) }}>
                      <Text variant="h2" style={{ flex: 1 }}>{g.name}</Text>
                      <Pill tone={st.tone}>{st.label}</Pill>
                    </View>
                    <Text variant="muted" style={{ marginTop: space(1) }}>
                      {plural(g.activeMemberCount, "member")}
                      {g.matchCount > 0 ? `  ·  ${plural(g.matchCount, "match", "matches")}` : ""}
                    </Text>
                    {pct != null ? (
                      <View style={{ marginTop: space(3) }}>
                        <View style={{ height: 6, borderRadius: 999, backgroundColor: colors.paper.soft, overflow: "hidden" }}>
                          <View style={{ height: 6, width: `${pct}%`, backgroundColor: colors.brand[500] }} />
                        </View>
                        <Text variant="muted" style={{ marginTop: space(1.5), fontSize: 12 }}>
                          {g.progress!.voted} of {g.progress!.total} voted on the current card
                        </Text>
                      </View>
                    ) : g.status === "swiping" ? (
                      <Text style={{ marginTop: space(2), color: colors.brand[600], fontWeight: "700", fontSize: 13 }}>
                        Ready to swipe →
                      </Text>
                    ) : null}
                    {g.upcomingPlan ? (
                      <View style={{ marginTop: space(3), flexDirection: "row", alignItems: "center", gap: space(2), backgroundColor: colors.lime[300], borderRadius: radius.md, padding: space(2.5) }}>
                        <Text style={{ fontSize: 16 }}>{g.upcomingPlan.activity.categoryIcon}</Text>
                        <Text style={{ flex: 1, fontSize: 13, fontWeight: "700", color: colors.lime[700] }} numberOfLines={1}>
                          {g.upcomingPlan.activity.title} · {formatWhen(g.upcomingPlan.startsAt)}
                        </Text>
                      </View>
                    ) : null}
                  </Card>
                </Pressable>
              );
            })
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
