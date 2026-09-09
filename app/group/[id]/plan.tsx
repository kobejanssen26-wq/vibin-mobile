import { useEffect, useState } from "react";
import { Image, Linking, Share, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { Avatar, Button, Card, ErrorView, Loading, Screen, Text } from "@/components/ui";
import { api, ApiError } from "@/api/client";
import { haptic } from "@/lib/haptics";
import { formatWhen, formatDuration } from "@/lib/format";
import { colors, space } from "@/theme";
import type { PlanDTO } from "@/api/types";

export default function Plan() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const r = useRouter();
  const [plan, setPlan] = useState<PlanDTO | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<{ plans: PlanDTO[] }>(`/groups/${id}/plans`)
      .then(({ plans }) => setPlan(plans[0] ?? null))
      .catch((e) => setErr(e instanceof ApiError ? e.message : "Could not load plan."))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Screen scroll={false}><Loading /></Screen>;
  if (err) return <Screen scroll={false}><ErrorView message={err} /></Screen>;
  if (!plan) {
    return (
      <Screen scroll={false}>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: space(2) }}>
          <Text variant="h2">No plan yet</Text>
          <Text variant="muted">This group hasn't locked in a plan. Keep swiping.</Text>
        </View>
      </Screen>
    );
  }

  const a = plan.activity;
  const booking = a.bookingUrl ?? a.ticketUrl;

  const openBooking = () => {
    if (!booking) return;
    haptic.tap();
    void WebBrowser.openBrowserAsync(booking);
  };

  return (
    <Screen>
      <View style={{ gap: space(4) }}>
        <Card style={{ padding: 0, overflow: "hidden" }}>
          <View style={{ height: 180, backgroundColor: colors.brand[600] }}>
            {a.imageUrl ? (
              <Image source={{ uri: a.imageUrl }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
            ) : (
              <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontSize: 56 }}>{a.categoryIcon}</Text>
              </View>
            )}
          </View>
          <View style={{ padding: space(4), gap: space(3) }}>
            <Text variant="h2">{a.title}</Text>
            {a.provider ? <Text variant="muted">at {a.provider}</Text> : null}
            <Text variant="muted" style={{ lineHeight: 20 }}>{a.description}</Text>
            <View style={{ borderTopWidth: 1, borderTopColor: colors.paper.line, paddingTop: space(3), gap: space(2) }}>
              <Row icon="📍" text={plan.locationLabel} />
              <Row icon="📅" text={formatWhen(plan.startsAt)} />
              <Row icon="🏷️" text={a.priceLabel} />
              {a.durationMin ? <Row icon="⏱️" text={formatDuration(a.durationMin)} /> : null}
              {a.minAge ? <Row icon="ℹ️" text={`Minimum age ${a.minAge}`} /> : null}
            </View>
          </View>
        </Card>

        <Card style={{ gap: space(2) }}>
          <Text variant="label">Everyone's going</Text>
          <View style={{ flexDirection: "row", gap: space(2) }}>
            {plan.members.slice(0, 10).map((m) => (
              <Avatar key={m.id} name={m.displayName} url={m.avatarUrl} size={36} />
            ))}
          </View>
        </Card>

        <View style={{ gap: space(2) }}>
          {booking ? (
            <Button title={a.ticketUrl ? "Get tickets" : "Book with the provider"} onPress={openBooking} />
          ) : (
            <Text variant="muted" style={{ textAlign: "center" }}>
              No online booking — {a.websiteUrl ? "check the provider's site" : "contact the venue directly"}.
            </Text>
          )}
          {a.websiteUrl ? (
            <Button title="Provider website" kind="outline" onPress={() => WebBrowser.openBrowserAsync(a.websiteUrl!)} />
          ) : null}
          {plan.startsAt ? (
            <Button title="Add to calendar" kind="outline" onPress={() => Linking.openURL(plan.calendar.googleUrl)} />
          ) : null}
          <Button
            title="Share"
            kind="outline"
            onPress={() => Share.share({ message: `VIBIN plan: ${a.title} — ${formatWhen(plan.startsAt)}` })}
          />
          <Button title="Open group chat" kind="ghost" onPress={() => r.push(`/group/${id}/chat`)} />
        </View>

        <Text variant="muted" style={{ fontSize: 12, textAlign: "center" }}>
          {a.availabilityNote}
        </Text>
      </View>
    </Screen>
  );
}

function Row({ icon, text }: { icon: string; text: string }) {
  return (
    <View style={{ flexDirection: "row", gap: space(2.5), alignItems: "center" }}>
      <Text>{icon}</Text>
      <Text style={{ flex: 1 }}>{text}</Text>
    </View>
  );
}
