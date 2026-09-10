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
import type { MatchDTO, SwipeCard as SwipeCardT, SwipeState } from "@/api/types";

const PREFETCH_AT = 8;

export default function Swipe() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const r = useRouter();
  const [meta, setMeta] = useState<Omit<SwipeState, "queue"> | null>(null);
  const [queue, setQueue] = useState<SwipeCardT[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [celebrate, setCelebrate] = useState<MatchDTO | null>(null);

  const seen = useRef<Set<string>>(new Set());
  const votedLocally = useRef<Set<string>>(new Set());
  const extending = useRef(false);
  const initialised = useRef(false);

  const applyServer = useCallback((s: SwipeState, replace: boolean) => {
    const { queue: serverQueue, ...rest } = s;
    setMeta(rest);
    if (s.newMatch && !seen.current.has(s.newMatch.id) && s.status !== "swiping") {
      seen.current.add(s.newMatch.id);
      setCelebrate(s.newMatch);
      haptic.success();
    }
    setQueue((prev) => {
      if (replace || !initialised.current) {
        initialised.current = true;
        return serverQueue.filter((c) => !votedLocally.current.has(c.activity.id));
      }
      // poll / prefetch merge: keep local order, only append genuinely-new cards
      const localIds = new Set(prev.map((c) => c.activity.id));
      const added = serverQueue.filter(
        (c) => !localIds.has(c.activity.id) && !votedLocally.current.has(c.activity.id),
      );
      return added.length ? [...prev, ...added] : prev;
    });
  }, []);

  const load = useCallback(
    async (replace = false) => {
      try {
        const s = await api<SwipeState>(`/groups/${id}/swipe`);
        applyServer(s, replace);
        setErr(null);
      } catch (e) {
        setErr(e instanceof ApiError ? e.message : "Could not load swipe.");
      } finally {
        setLoading(false);
      }
    },
    [id, applyServer],
  );

  const extend = useCallback(async () => {
    if (extending.current || !meta?.hasMore) return;
    extending.current = true;
    try {
      const s = await api<SwipeState>(`/groups/${id}/swipe/extend`, {
        method: "POST",
        body: {},
      });
      applyServer(s, false);
    } catch {
      /* silent — next swipe retries */
    } finally {
      extending.current = false;
    }
  }, [id, meta?.hasMore, applyServer]);

  useEffect(() => {
    void load(true);
    const t = setInterval(() => void load(false), 5000);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => {
    if (queue.length <= PREFETCH_AT && meta?.hasMore) void extend();
  }, [queue.length, meta?.hasMore, extend]);

  const vote = async (dir: SwipeDir) => {
    if (busy || queue.length === 0) return;
    const card = queue[0]!;
    setBusy(true);
    votedLocally.current.add(card.activity.id);
    setQueue((q) => q.slice(1));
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
      // meta refreshes on the 5 s poll — no GET per swipe
      setMeta((m) =>
        m ? { ...m, swipedByYou: m.swipedByYou + 1, lastVoted: card } : m,
      );
    } catch (e) {
      votedLocally.current.delete(card.activity.id);
      setErr(e instanceof ApiError ? e.message : "Vote failed.");
      await load(true);
    } finally {
      setBusy(false);
    }
  };

  const undo = async () => {
    setBusy(true);
    try {
      const res = await api<{ undoneActivityId: string }>(
        `/groups/${id}/swipe/undo`,
        { method: "POST", body: {} },
      );
      votedLocally.current.delete(res.undoneActivityId);
      haptic.impactLight();
      await load(true);
    } catch {
      // nothing to undo
    } finally {
      setBusy(false);
    }
  };

  if (loading && !meta)
    return (
      <Wrap>
        <Loading label="Loading cards…" />
      </Wrap>
    );
  if (err && !meta)
    return (
      <Wrap>
        <ErrorView message={err} onRetry={() => load(true)} />
      </Wrap>
    );
  if (!meta) return null;

  const [top, next] = queue;
  const waitingForMore = queue.length === 0 && meta.hasMore;
  const trulyDone = queue.length === 0 && !meta.hasMore;

  return (
    <Wrap>
      <View style={s.header}>
        <Pressable onPress={() => r.back()} hitSlop={12}>
          <Text style={{ fontWeight: "700", color: colors.navy[500] }}>‹ Group</Text>
        </Pressable>
        {meta.currentProgress && meta.currentProgress.total > 1 ? (
          <View style={s.progress}>
            <Text style={{ fontSize: 12, fontWeight: "700", color: colors.navy.DEFAULT }}>
              {meta.currentProgress.voted}/{meta.currentProgress.total} in
            </Text>
          </View>
        ) : (
          <View />
        )}
      </View>

      {meta.filters ? (
        <Pressable
          disabled={!meta.canChangeFilters}
          onPress={() => r.push(`/group/${id}/configure`)}
          style={s.filterBar}
        >
          <Text style={{ fontSize: 12, fontWeight: "700", color: colors.navy.DEFAULT }}>
            {meta.filters.allActivities
              ? "All activities"
              : meta.filters.categories.length === 1
                ? cap(meta.filters.categories[0]!)
                : `${meta.filters.categories.length} categories`}
            {meta.filters.locationLabel
              ? ` · ${meta.filters.locationLabel} ${meta.filters.radiusKm}km`
              : ""}
            {meta.filters.budgetBand !== "any" ? ` · ${meta.filters.budgetBand}` : ""}
          </Text>
          {meta.canChangeFilters ? (
            <Text style={{ fontSize: 12, fontWeight: "700", color: colors.brand[500] }}>
              Change ›
            </Text>
          ) : null}
        </Pressable>
      ) : null}

      {trulyDone ? (
        <EmptyState
          emoji={
            meta.status === "planned" ? "🎉" : meta.status === "date_matching" ? "📅" : "✓"
          }
          title={
            meta.status === "date_matching"
              ? "Time to pick a date"
              : meta.status === "planned"
                ? "You've got a plan"
                : "That's everything for now"
          }
          message={
            meta.status === "date_matching"
              ? "Everyone matched an activity. Now vote on when to go."
              : meta.status === "planned"
                ? "The plan has everything: place, time, price and the booking link."
                : meta.canChangeFilters
                  ? "You've seen every activity that fits. Widen the radius or change the category for more."
                  : "You've seen every activity that fits these filters."
          }
          action={
            meta.status === "date_matching" ? (
              <Button title="Vote on dates" onPress={() => r.replace(`/group/${id}/date`)} />
            ) : meta.status === "planned" ? (
              <Button title="View the plan" onPress={() => r.replace(`/group/${id}/plan`)} />
            ) : meta.canChangeFilters ? (
              <Button title="Change filters" onPress={() => r.push(`/group/${id}/configure`)} />
            ) : (
              <Button title="Back to group" kind="outline" onPress={() => r.back()} />
            )
          }
        />
      ) : waitingForMore ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Loading label="Loading more…" />
        </View>
      ) : (
        <>
          <View style={s.stack}>
            {next ? (
              <SwipeCard
                key={next.activity.id}
                activity={next.activity}
                interactive={false}
                behind
              />
            ) : null}
            {top ? (
              <SwipeCard key={top.activity.id} activity={top.activity} onSwipe={vote} />
            ) : null}
          </View>

          <View style={s.controls}>
            <RoundBtn label="Pass" tone="pass" big onPress={() => vote("nope")} disabled={busy}>
              ✕
            </RoundBtn>
            <RoundBtn
              label="Undo"
              tone="plain"
              onPress={undo}
              disabled={busy || !meta.lastVoted}
            >
              ↺
            </RoundBtn>
            <RoundBtn
              label="Love it"
              tone="lime"
              onPress={() => vote("superlike")}
              disabled={busy}
            >
              ★
            </RoundBtn>
            <RoundBtn label="Yes" tone="like" big onPress={() => vote("like")} disabled={busy}>
              ♥
            </RoundBtn>
          </View>
          <Text variant="muted" style={{ textAlign: "center", fontSize: 12 }}>
            {meta.swipedByYou > 0 ? `${meta.swipedByYou} swiped · ` : ""}
            {queue.length}
            {meta.hasMore ? "+" : ""} to go · drag or tap
          </Text>
        </>
      )}

      {celebrate ? (
        <Animated.View entering={FadeIn} style={s.overlay}>
          <Animated.View entering={ZoomIn.springify()} style={s.matchCard}>
            <Text style={{ color: colors.lime[400], fontWeight: "800", letterSpacing: 2 }}>
              IT'S A MATCH
            </Text>
            <Text
              style={{
                color: "#fff",
                fontSize: 24,
                fontWeight: "800",
                textAlign: "center",
                marginTop: space(2),
              }}
            >
              {celebrate.activity.title}
            </Text>
            <Text
              style={{
                color: "rgba(255,255,255,0.75)",
                marginTop: space(1),
                textAlign: "center",
              }}
            >
              The whole group wants to do this.
            </Text>
            <Button
              title={
                celebrate.status === "complete"
                  ? "See the plan"
                  : celebrate.needsDateMatch
                    ? "Pick a date"
                    : "Nice"
              }
              kind="lime"
              style={{ marginTop: space(5), alignSelf: "stretch" }}
              onPress={() => {
                const m = celebrate;
                setCelebrate(null);
                if (m.status === "complete") r.replace(`/group/${id}/plan`);
                else if (m.needsDateMatch) r.replace(`/group/${id}/date`);
                else void load(false);
              }}
            />
          </Animated.View>
        </Animated.View>
      ) : null}
    </Wrap>
  );
}

function cap(x: string): string {
  return x.replace(/_/g, " ").replace(/^\w/, (m) => m.toUpperCase());
}

function Wrap({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.paper.DEFAULT, padding: space(4) }}
      edges={["top", "bottom"]}
    >
      {children}
    </SafeAreaView>
  );
}

type Tone = "pass" | "like" | "lime" | "plain";
function RoundBtn({
  children,
  label,
  onPress,
  disabled,
  tone,
  big,
}: {
  children: React.ReactNode;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  tone: Tone;
  big?: boolean;
}) {
  const size = big ? 64 : 48;
  const bg = { pass: "#fff", like: colors.brand[500], lime: colors.lime[400], plain: "#fff" }[
    tone
  ];
  const fg = {
    pass: colors.navy.DEFAULT,
    like: "#fff",
    lime: colors.navy.DEFAULT,
    plain: colors.navy[400],
  }[tone];
  return (
    <Pressable
      accessibilityLabel={label}
      onPress={disabled ? undefined : onPress}
      style={({ pressed }) => [
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: bg,
          alignItems: "center",
          justifyContent: "center",
          ...shadow.card,
        },
        pressed && { transform: [{ scale: 0.9 }] },
        disabled && { opacity: 0.4 },
      ]}
    >
      <Text style={{ color: fg, fontSize: big ? 24 : 18, fontWeight: "700" }}>{children}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: space(3),
    minHeight: 32,
  },
  progress: {
    backgroundColor: colors.paper.soft,
    borderRadius: radius.pill,
    paddingHorizontal: space(3),
    paddingVertical: space(1.5),
  },
  filterBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space(2),
    backgroundColor: colors.paper.soft,
    borderRadius: radius.pill,
    paddingHorizontal: space(3),
    paddingVertical: space(2),
    marginBottom: space(3),
  },
  stack: {
    flex: 1,
    alignSelf: "center",
    width: "100%",
    maxWidth: 420,
    aspectRatio: 3 / 4.1,
    marginBottom: space(4),
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: space(4),
    marginBottom: space(3),
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(16,20,38,0.72)",
    alignItems: "center",
    justifyContent: "center",
    padding: space(6),
  },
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
