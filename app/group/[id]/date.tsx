import { useCallback, useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Button, Card, ErrorView, Loading, Screen, Text } from "@/components/ui";
import { api, ApiError } from "@/api/client";
import { haptic } from "@/lib/haptics";
import { formatDay, formatTime } from "@/lib/format";
import { colors, radius, space } from "@/theme";
import type { DateMatchState } from "@/api/types";

const VOTES = [
  { v: "yes", label: "Yes", bg: colors.lime[400], fg: colors.navy.DEFAULT },
  { v: "maybe", label: "Maybe", bg: "#fbbf24", fg: colors.navy.DEFAULT },
  { v: "no", label: "No", bg: colors.danger[500], fg: "#fff" },
] as const;

export default function DateMatch() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const r = useRouter();
  const [state, setState] = useState<DateMatchState | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setState(await api<DateMatchState>(`/groups/${id}/date-match`));
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Could not load.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [load]);

  const cast = async (optionId: string, value: "yes" | "no" | "maybe") => {
    setBusy(true);
    try {
      const res = await api<{ completed: boolean; state: DateMatchState }>(
        `/groups/${id}/date-match/vote`,
        { method: "POST", body: { optionId, value } },
      );
      setState(res.state);
      if (res.completed) {
        haptic.success();
        setTimeout(() => r.replace(`/group/${id}/plan`), 900);
      } else {
        haptic.tap();
      }
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Vote failed.");
    } finally {
      setBusy(false);
    }
  };

  if (loading && !state) return <Screen scroll={false}><Loading label="Loading date vote…" /></Screen>;
  if (err && !state) return <Screen scroll={false}><ErrorView message={err} onRetry={load} /></Screen>;
  if (!state) return null;

  if (state.status === "matched") {
    return (
      <Screen scroll={false}>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: space(3) }}>
          <Text style={{ fontSize: 44 }}>✓</Text>
          <Text variant="title">A time everyone can make</Text>
          <Button title="See the plan" onPress={() => r.replace(`/group/${id}/plan`)} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={{ gap: space(4) }}>
        <Text variant="muted">
          For <Text style={{ fontWeight: "700", color: colors.navy.DEFAULT }}>{state.activity.title}</Text>.
          VIBIN picks the first slot everyone can make.
        </Text>

        {state.status === "no_consensus" ? (
          <View style={{ backgroundColor: "#fffbeb", borderColor: "#fcd34d", borderWidth: 1, borderRadius: radius.md, padding: space(3) }}>
            <Text style={{ color: "#92400e", fontSize: 13 }}>
              No slot works for everyone yet. Change a vote — VIBIN won't pick a time that leaves someone out.
            </Text>
          </View>
        ) : null}

        {state.options.map((o) => (
          <Card key={o.id} style={o.unanimous ? { borderColor: colors.lime[400], borderWidth: 2 } : undefined}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <View>
                <Text style={{ fontWeight: "800" }}>{formatDay(o.startsAt)}</Text>
                <Text variant="muted">{formatTime(o.startsAt)}</Text>
              </View>
              {o.unanimous ? <Text style={{ color: colors.lime[700], fontWeight: "800", fontSize: 12 }}>✓ WORKS FOR ALL</Text> : null}
            </View>
            <View style={{ flexDirection: "row", gap: space(2), marginTop: space(3) }}>
              {VOTES.map((b) => {
                const on = o.yourVote === b.v;
                return (
                  <Pressable
                    key={b.v}
                    disabled={busy}
                    onPress={() => cast(o.id, b.v)}
                    style={{ flex: 1, borderRadius: radius.md, paddingVertical: space(3), alignItems: "center", backgroundColor: on ? b.bg : colors.paper.soft }}
                  >
                    <Text style={{ fontWeight: "700", color: on ? b.fg : colors.navy[400] }}>{b.label}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Text variant="muted" style={{ fontSize: 12, marginTop: space(2.5) }}>
              {o.tally.yes} yes · {o.tally.maybe} maybe · {o.tally.no} no
              {o.tally.notVoted > 0 ? ` · ${o.tally.notVoted} to vote` : ""}
            </Text>
          </Card>
        ))}
      </View>
    </Screen>
  );
}
