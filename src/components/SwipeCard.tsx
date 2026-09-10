import { useCallback } from "react";
import { Dimensions, Image, StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { colors, font, radius, shadow, space } from "@/theme";
import { haptic } from "@/lib/haptics";
import { formatDuration } from "@/lib/format";
import { Text } from "@/components/ui";
import type { ActivityDTO } from "@/api/types";

export type SwipeDir = "like" | "nope" | "superlike";

const { width: SCREEN_W } = Dimensions.get("window");
const SWIPE_X = SCREEN_W * 0.28;
const SWIPE_Y = 140;

export function SwipeCard({
  activity,
  onSwipe,
  interactive = true,
  behind = false,
}: {
  activity: ActivityDTO;
  onSwipe?: (dir: SwipeDir) => void;
  interactive?: boolean;
  behind?: boolean;
}) {
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const gone = useSharedValue(0);

  const fire = useCallback(
    (dir: SwipeDir) => {
      haptic.impactMedium();
      onSwipe?.(dir);
    },
    [onSwipe],
  );

  const pan = Gesture.Pan()
    .enabled(interactive)
    .onUpdate((e) => {
      x.value = e.translationX;
      y.value = e.translationY;
    })
    .onEnd((e) => {
      const flungX = Math.abs(e.velocityX) > 800;
      if (x.value > SWIPE_X || (flungX && e.velocityX > 0)) {
        gone.value = 1;
        x.value = withTiming(SCREEN_W * 1.5, { duration: 220 });
        runOnJS(fire)("like");
      } else if (x.value < -SWIPE_X || (flungX && e.velocityX < 0)) {
        gone.value = 1;
        x.value = withTiming(-SCREEN_W * 1.5, { duration: 220 });
        runOnJS(fire)("nope");
      } else if (y.value < -SWIPE_Y) {
        gone.value = 1;
        y.value = withTiming(-SCREEN_W * 1.6, { duration: 240 });
        runOnJS(fire)("superlike");
      } else {
        x.value = withSpring(0, { damping: 16, stiffness: 180 });
        y.value = withSpring(0, { damping: 16, stiffness: 180 });
      }
    });

  const cardStyle = useAnimatedStyle(() => {
    const rot = interpolate(x.value, [-SCREEN_W, SCREEN_W], [-12, 12]);
    const scale = behind ? 0.94 : 1;
    return {
      transform: [
        { translateX: x.value },
        { translateY: y.value + (behind ? 14 : 0) },
        { rotate: `${rot}deg` },
        { scale },
      ],
      opacity: gone.value ? withTiming(0, { duration: 200 }) : 1,
    };
  });

  const likeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(x.value, [0, SWIPE_X], [0, 1], "clamp"),
  }));
  const nopeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(x.value, [0, -SWIPE_X], [0, 1], "clamp"),
  }));
  const superStyle = useAnimatedStyle(() => ({
    opacity: interpolate(y.value, [0, -SWIPE_Y], [0, 1], "clamp"),
  }));

  const a = activity;

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[s.card, cardStyle, behind && { zIndex: 1 }]}>
        <View style={s.media}>
          {a.imageUrl ? (
            <Image source={{ uri: a.imageUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          ) : (
            <View style={[StyleSheet.absoluteFill, s.mediaFallback]}>
              <Text style={{ fontSize: 64 }}>{a.categoryIcon}</Text>
            </View>
          )}
          <View style={s.scrim} />
          <View style={s.chip}>
            <Text style={{ fontSize: font.size.xs, fontWeight: "700" }}>
              {a.categoryIcon}  {a.categoryLabel}
            </Text>
          </View>
          {a.imageUrl && a.imageAttribution ? (
            <View style={s.credit} pointerEvents="none">
              <Text numberOfLines={1} style={s.creditText}>
                {a.imageAttribution}
              </Text>
            </View>
          ) : null}

          <Animated.View style={[s.stamp, s.stampLike, likeStyle]}>
            <Text style={[s.stampText, { color: colors.brand[500] }]}>YES</Text>
          </Animated.View>
          <Animated.View style={[s.stamp, s.stampNope, nopeStyle]}>
            <Text style={[s.stampText, { color: colors.navy.DEFAULT }]}>PASS</Text>
          </Animated.View>
          <Animated.View style={[s.stamp, s.stampSuper, superStyle]}>
            <Text style={[s.stampText, { color: colors.lime[500] }]}>LOVE IT</Text>
          </Animated.View>

          <View style={s.mediaText}>
            <Text style={{ color: "#fff", fontSize: font.size.xl, fontWeight: "800" }}>
              {a.title}
            </Text>
            <Text style={{ color: "rgba(255,255,255,0.9)", fontSize: font.size.sm }}>
              📍 {a.locationLabel}
              {a.distanceKm != null ? `  ·  ${a.distanceKm} km` : ""}
            </Text>
          </View>
        </View>

        <View style={s.body}>
          <View style={s.metaRow}>
            <View style={[s.metaPill, { backgroundColor: colors.brand[50] }]}>
              <Text style={{ color: colors.brand[700], fontSize: font.size.xs, fontWeight: "700" }}>
                {a.priceLabel}
              </Text>
            </View>
            {a.durationMin ? (
              <View style={s.metaPill}>
                <Text style={s.metaText}>{formatDuration(a.durationMin)}</Text>
              </View>
            ) : null}
            {a.indoorOutdoor ? (
              <View style={s.metaPill}>
                <Text style={s.metaText}>
                  {a.indoorOutdoor === "both" ? "Indoor & outdoor" : a.indoorOutdoor === "indoor" ? "Indoor" : "Outdoor"}
                </Text>
              </View>
            ) : null}
            {a.minAge ? (
              <View style={s.metaPill}>
                <Text style={s.metaText}>{a.minAge}+</Text>
              </View>
            ) : null}
          </View>
          <Text variant="muted" numberOfLines={4} style={{ lineHeight: 20 }}>
            {a.description}
          </Text>
          {a.provider ? (
            <Text variant="muted" style={{ fontSize: font.size.xs }}>
              at <Text style={{ fontWeight: "700", color: colors.navy[500] }}>{a.provider}</Text>
            </Text>
          ) : null}
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const s = StyleSheet.create({
  card: {
    position: "absolute",
    inset: 0,
    borderRadius: radius.xl + 6,
    backgroundColor: colors.paper.card,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.paper.line,
    ...shadow.card,
  },
  media: { height: "56%", width: "100%", backgroundColor: colors.navy[700] },
  mediaFallback: {
    backgroundColor: colors.brand[600],
    alignItems: "center",
    justifyContent: "center",
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    top: "50%",
    backgroundColor: "transparent",
  },
  chip: {
    position: "absolute",
    left: space(3),
    top: space(3),
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: radius.pill,
    paddingHorizontal: space(3),
    paddingVertical: space(1.5),
  },
  mediaText: { position: "absolute", left: space(4), right: space(4), bottom: space(3) },
  credit: {
    position: "absolute",
    right: space(2),
    top: space(2),
    maxWidth: "62%",
    backgroundColor: "rgba(11,17,32,0.45)",
    borderRadius: radius.sm,
    paddingHorizontal: space(1.5),
    paddingVertical: space(0.5),
  },
  creditText: { color: "rgba(255,255,255,0.8)", fontSize: 10, fontWeight: "500" },
  stamp: {
    position: "absolute",
    top: space(6),
    borderWidth: 4,
    borderRadius: radius.md,
    paddingHorizontal: space(3),
    paddingVertical: space(1),
    backgroundColor: "rgba(255,255,255,0.85)",
  },
  stampLike: { left: space(4), borderColor: colors.brand[500], transform: [{ rotate: "-12deg" }] },
  stampNope: { right: space(4), borderColor: colors.navy.DEFAULT, transform: [{ rotate: "12deg" }] },
  stampSuper: { alignSelf: "center", bottom: space(6), top: undefined, borderColor: colors.lime[500] },
  stampText: { fontSize: font.size.xl, fontWeight: "800", letterSpacing: 2 },
  body: { flex: 1, padding: space(4), gap: space(2.5) },
  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: space(1.5) },
  metaPill: {
    backgroundColor: colors.paper.soft,
    borderRadius: radius.pill,
    paddingHorizontal: space(2.5),
    paddingVertical: space(1),
  },
  metaText: { color: colors.navy[500], fontSize: font.size.xs, fontWeight: "600" },
});
