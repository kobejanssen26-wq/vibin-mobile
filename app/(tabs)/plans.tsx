import { Pressable, ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card, EmptyState, ErrorView, Loading, Text } from "@/components/ui";
import { useResource } from "@/lib/useResource";
import { formatWhen } from "@/lib/format";
import { colors, space } from "@/theme";
import type { PlanDTO } from "@/api/types";

export default function Plans() {
  const r = useRouter();
  const { data, loading, error, reload } = useResource<{ plans: PlanDTO[] }>(
    "/me/plans",
    { pollMs: 20000 },
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper.DEFAULT }} edges={["top"]}>
      <View style={{ padding: space(5), paddingBottom: space(3) }}>
        <Text variant="title">Plans</Text>
        <Text variant="muted">Everything your groups have locked in.</Text>
      </View>
      {loading && !data ? (
        <Loading />
      ) : error && !data ? (
        <ErrorView message={error} onRetry={reload} />
      ) : (data?.plans ?? []).length === 0 ? (
        <EmptyState emoji="📅" title="No plans yet" message="Match on an activity with a group and it shows up here." />
      ) : (
        <ScrollView contentContainerStyle={{ padding: space(5), paddingTop: 0, gap: space(3) }}>
          {data!.plans.map((p) => (
            <Pressable key={p.id} onPress={() => r.push(`/group/${p.groupId}/plan`)}>
              <Card>
                <View style={{ flexDirection: "row", gap: space(3), alignItems: "center" }}>
                  <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: colors.lime[300], alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontSize: 20 }}>{p.activity.categoryIcon}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text variant="h2" numberOfLines={1}>{p.activity.title}</Text>
                    <Text variant="muted" numberOfLines={1}>
                      {formatWhen(p.startsAt)} · {p.groupName}
                    </Text>
                  </View>
                </View>
              </Card>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
