import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, { FadeIn, ZoomIn } from "react-native-reanimated";
import { api, ApiError } from "@/api/client";
import { SwipeCard, type SwipeDir } from "@/components/SwipeCard";
import { Button, EmptyState, ErrorView, Loading, Text } from "@/components/ui";
import { haptic } from "@/lib/haptics";
import { colors, radius, shadow, space } from "@/theme";
import type { MatchDTO, SwipeState } from "@/api/types";

export default function Swipe() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const r = useRouter();
  const [state, setState] = useState<SwipeState | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [celebrate, setCelebrate] = useState<MatchDTO | null>(null);
  const seen = useRef<Set<string>>(new Set());

  const load = useCallback(async () => {
    try {
      const s = await api<SwipeState>(`/groups/${id}/swipe`);
      setState(s);
      if (s.newMatch && !seen.current.has(s.newMatch.id) && s.status !== "swiping") {
        seen.current.add(s.newMatch.id);
        setCelebrate(s.newMatch);
        haptic.success();
      }
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Could not load swipe.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [load]);

  const vote = async (dir: SwipeDir) => {
    if (!state || busy || state.queue.length === 0) return;
    const card = state.queue[0]!;
    setBusy(true);
    setState({ ...state, queue: state.queue.slice(1) }); // optimistic pop
    try {
      const res = await api<{ newMatch: MatchDTO | null }>(`/groups/${id}/swipe`, {
        method: "POST",
        body: { activityId: card.activity.id, value: dir },
      });
      if (res.newMatch && !seen.current.has(res.newMatch.id)) {
        seen.current.add(res.newMatch.id);
        setCelebrate(res.newMatch);
        haptic.success();
      }
      await load();
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Vote failed.");
      await load();
    } finally {
      setBusy(false);
    }
  };

  const undo = async () => {
    setBusy(true);
    try {
      await api(`/groups/${id}/swipe/undo`, { method: "POST", body: {} });
      haptic.impactLight();
      await load();
    } catch {
      // nothing to undo
    } finally {
      setBusy(false);
    }
  };

  if (loading && !state) return <Wrap><Loading label="Loading cards…" /></Wrap>;
  if (err && !state) return <Wrap><ErrorView message={err} onRetry={load} /></Wrap>;
  if (!state) return null;

  const done = state.queue.length === 0;
  const [top, next] = state.queue;

  return (
    <Wrap>
      <View style={s.header}>
        <Pressable onPress={() => r.back()} hitSlop={12}>
          <Text style={{ fontWeight: "700", color: colors.navy[500] }}>‹ Group</Text>
        </Pressable>
        {state.currentProgress && state.currentProgress.total > 1 ? (
          <View style={s.progress}>
            <Text style={{ fontSize: 12, fontWeight: "700", color: colors.navy.DEFAULT }}>
              {state.currentProgress.voted}/{state.currentProgress.total} in
            </Text>
          </View>
        ) : <View />}
      </View>

      {done ? (
        <EmptyState
          emoji={state.status === "planned" ? "🎉" : state.status === "date_matching" ? "📅" : "✓"}
          title={
            state.status === "date_matching" ? "Time to pick a date"
            : state.status === "planned" ? "You've got a plan"
            : "All caught up"
          }
          message={
            state.status === "date_matching" ? "Everyone matched an activity. Now vote on when to go."
            : state.status === "planned" ? "The plan has everything: place, time, price and the booking link."
            : "You've voted on every card. Waiting on the others, or widen the filters."
          }
          action={
            state.status === "date_matching" ? <Button title="Vote on dates" onPress={() => r.replace(`/group/${id}/date`)} />
            : state.status === "planned" ? <Button title="View the plan" onPress={() => r.replace(`/group/${id}/plan`)} />
            : <Button title="Back to group" kind="outline" onPress={() => r.back()} />
          }
        />
      ) : (
        <>
          <View style={s.stack}>
            {next ? <SwipeCard key={next.activity.id} activity={next.activity} interactive={false} behind /> : null}
            {top ? <SwipeCard key={top.activity.id} activity={top.activity} onSwipe={vote} /> : null}
          </View>

          <View style={s.controls}>
            <RoundBtn label="Pass" tone="pass" big onPress={() => vote("nope")} disabled={busy}>✕</RoundBtn>
            <RoundBtn label="Undo" tone="plain" onPress={undo} disabled={busy || !state.lastVoted}>↺</RoundBtn>
            <RoundBtn label="Love it" tone="lime" onPress={() => vote("superlike")} disabled={busy}>★</RoundBtn>
            <RoundBtn label="Yes" tone="like" big onPress={() => vote("like")} disabled={busy}>♥</RoundBtn>
          </View>
          <Text variant="muted" style={{ textAlign: "center", fontSize: 12 }}>
            {state.queue.length} card{state.queue.length === 1 ? "" : "s"} left · drag or tap
          </Text>
        </>
      )}

      {celebrate ? (
        <Animated.View entering={FadeIn} style={s.overlay}>
          <Animated.View entering={ZoomIn.springify()} style={s.matchCard}>
            <Text style={{ color: colors.lime[400], fontWeight: "800", letterSpacing: 2 }}>IT'S A MATCH</Text>
            <Text style={{ color: "#fff", fontSize: 24, fontWeight: "800", textAlign: "center", marginTop: space(2) }}>
              {celebrate.activity.title}
            </Text>
            <Text style={{ color: "rgba(255,255,255,0.75)", marginTop: space(1), textAlign: "center" }}>
              The whole group wants to do this.
            </Text>
            <Button
              title={celebrate.status === "complete" ? "See the plan" : celebrate.needsDateMatch ? "Pick a date" : "Nice"}
              kind="lime"
              style={{ marginTop: space(5), alignSelf: "stretch" }}
              onPress={() => {
                const m = celebrate;
                setCelebrate(null);
                if (m.status === "complete") r.replace(`/group/${id}/plan`);
                else if (m.needsDateMatch) r.replace(`/group/${id}/date`);
                else void load();
              }}
            />
          </Animated.View>
        </Animated.View>
      ) : null}
    </Wrap>
  );
}

function Wrap({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper.DEFAULT, padding: space(4) }} edges={["top", "bottom"]}>
      {children}
    </SafeAreaView>
  );
}

type Tone = "pass" | "like" | "lime" | "plain";
function RoundBtn({
  children, label, onPress, disabled, tone, big,
}: {
  children: React.ReactNode; label: string; onPress: () => void; disabled?: boolean; tone: Tone; big?: boolean;
}) {
  const size = big ? 64 : 48;
  const bg = { pass: "#fff", like: colors.brand[500], lime: colors.lime[400], plain: "#fff" }[tone];
  const fg = { pass: colors.navy.DEFAULT, like: "#fff", lime: colors.navy.DEFAULT, plain: colors.navy[400] }[tone];
  return (
    <Pressable
      accessibilityLabel={label}
      onPress={disabled ? undefined : onPress}
      style={({ pressed }) => [
        { width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: "center", justifyContent: "center", ...shadow.card },
        pressed && { transform: [{ scale: 0.9 }] },
        disabled && { opacity: 0.4 },
      ]}
    >
      <Text style={{ color: fg, fontSize: big ? 24 : 18, fontWeight: "700" }}>{children}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: space(3), minHeight: 32 },
  progress: { backgroundColor: colors.paper.soft, borderRadius: radius.pill, paddingHorizontal: space(3), paddingVertical: space(1.5) },
  stack: { flex: 1, alignSelf: "center", width: "100%", maxWidth: 420, aspectRatio: 3 / 4.1, marginBottom: space(4) },
  controls: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space(4), marginBottom: space(3) },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(16,20,38,0.72)", alignItems: "center", justifyContent: "center", padding: space(6) },
  matchCard: {
    backgroundColor: colors.navy.DEFAULT,
    borderRadius: radius.xl,
    padding: space(6),
    alignItems: "center",
    width: "100%",
    maxWidth: 360,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
});
