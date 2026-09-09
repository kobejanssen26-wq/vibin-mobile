import { type ReactNode } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text as RNText,
  type TextProps,
  TextInput,
  type TextInputProps,
  View,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, font, radius, shadow, space } from "@/theme";

/* ------------------------------- text ------------------------------- */
type Variant = "hero" | "title" | "h2" | "body" | "muted" | "label" | "eyebrow";
const textStyle: Record<Variant, object> = {
  hero: { fontSize: font.size.hero, fontWeight: "800", color: colors.navy.DEFAULT, letterSpacing: -1 },
  title: { fontSize: font.size.xl, fontWeight: "800", color: colors.navy.DEFAULT, letterSpacing: -0.4 },
  h2: { fontSize: font.size.md, fontWeight: "700", color: colors.navy.DEFAULT },
  body: { fontSize: font.size.base, color: colors.navy.DEFAULT },
  muted: { fontSize: font.size.sm, color: colors.navy[400] },
  label: { fontSize: font.size.sm, fontWeight: "600", color: colors.navy[500] },
  eyebrow: {
    fontSize: font.size.xs,
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: colors.brand[500],
  },
};
export function Text({
  variant = "body",
  style,
  ...rest
}: TextProps & { variant?: Variant }) {
  return <RNText {...rest} style={[textStyle[variant], style]} />;
}

/* ------------------------------ screen ------------------------------ */
export function Screen({
  children,
  scroll = true,
  pad = true,
  style,
}: {
  children: ReactNode;
  scroll?: boolean;
  pad?: boolean;
  style?: ViewStyle;
}) {
  const inner = (
    <View style={[pad && { padding: space(5) }, { flex: scroll ? undefined : 1 }, style]}>
      {children}
    </View>
  );
  return (
    <SafeAreaView style={s.screen} edges={["top", "left", "right"]}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={{ paddingBottom: space(10) }}
          keyboardShouldPersistTaps="handled"
        >
          {inner}
        </ScrollView>
      ) : (
        inner
      )}
    </SafeAreaView>
  );
}

/* ------------------------------ button ------------------------------ */
type BtnKind = "primary" | "lime" | "outline" | "ghost" | "danger";
export function Button({
  title,
  onPress,
  kind = "primary",
  loading,
  disabled,
  style,
}: {
  title: string;
  onPress: () => void;
  kind?: BtnKind;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}) {
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={off ? undefined : onPress}
      style={({ pressed }) => [
        s.btn,
        btnKind[kind],
        pressed && !off && { opacity: 0.85, transform: [{ scale: 0.985 }] },
        off && { opacity: 0.45 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={kind === "primary" || kind === "danger" ? "#fff" : colors.navy.DEFAULT} />
      ) : (
        <RNText style={[s.btnText, btnTextKind[kind]]}>{title}</RNText>
      )}
    </Pressable>
  );
}
const btnKind: Record<BtnKind, ViewStyle> = {
  primary: { backgroundColor: colors.brand[500], ...shadow.pop },
  lime: { backgroundColor: colors.lime[400] },
  danger: { backgroundColor: colors.danger[600] },
  outline: { backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.paper.line },
  ghost: { backgroundColor: "transparent" },
};
const btnTextKind: Record<BtnKind, object> = {
  primary: { color: colors.white },
  danger: { color: colors.white },
  lime: { color: colors.navy.DEFAULT },
  outline: { color: colors.navy.DEFAULT },
  ghost: { color: colors.navy[500] },
};

/* ------------------------------- field ----------------------------- */
export function Field({
  label,
  hint,
  error,
  style,
  ...rest
}: TextInputProps & { label?: string; hint?: string; error?: string }) {
  return (
    <View style={{ gap: space(1.5) }}>
      {label ? <Text variant="label">{label}</Text> : null}
      <TextInput
        placeholderTextColor={colors.navy[400]}
        style={[s.input, error ? { borderColor: colors.danger[500] } : null, style]}
        {...rest}
      />
      {error ? (
        <Text style={{ color: colors.danger[600], fontSize: font.size.xs }}>{error}</Text>
      ) : hint ? (
        <Text variant="muted" style={{ fontSize: font.size.xs }}>{hint}</Text>
      ) : null}
    </View>
  );
}

/* ------------------------------- card ------------------------------ */
export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Pill({ children, tone = "brand" }: { children: ReactNode; tone?: "brand" | "lime" | "slate" | "amber" }) {
  const bg = { brand: colors.brand[50], lime: colors.lime[300], slate: colors.paper.soft, amber: "#fef3c7" }[tone];
  const fg = { brand: colors.brand[700], lime: colors.lime[700], slate: colors.navy[500], amber: "#92400e" }[tone];
  return (
    <View style={{ backgroundColor: bg, borderRadius: radius.pill, paddingHorizontal: space(2.5), paddingVertical: space(1) }}>
      <RNText style={{ color: fg, fontSize: font.size.xs, fontWeight: "700" }}>{children}</RNText>
    </View>
  );
}

/* ------------------------------ states ---------------------------- */
export function Loading({ label }: { label?: string }) {
  return (
    <View style={s.center}>
      <ActivityIndicator color={colors.brand[500]} />
      {label ? <Text variant="muted" style={{ marginTop: space(2) }}>{label}</Text> : null}
    </View>
  );
}

export function EmptyState({
  emoji,
  title,
  message,
  action,
}: {
  emoji?: string;
  title: string;
  message?: string;
  action?: ReactNode;
}) {
  return (
    <View style={[s.center, { padding: space(8), gap: space(2) }]}>
      {emoji ? <RNText style={{ fontSize: 44 }}>{emoji}</RNText> : null}
      <Text variant="h2" style={{ textAlign: "center" }}>{title}</Text>
      {message ? (
        <Text variant="muted" style={{ textAlign: "center" }}>{message}</Text>
      ) : null}
      {action ? <View style={{ marginTop: space(3) }}>{action}</View> : null}
    </View>
  );
}

export function ErrorView({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={[s.center, { padding: space(6), gap: space(3) }]}>
      <Text variant="h2">Something went wrong</Text>
      <Text variant="muted" style={{ textAlign: "center" }}>{message}</Text>
      {onRetry ? <Button title="Try again" kind="outline" onPress={onRetry} /> : null}
    </View>
  );
}

/* ------------------------------ avatar ---------------------------- */
export function Avatar({
  name,
  url,
  size = 36,
}: {
  name: string;
  url?: string | null;
  size?: number;
}) {
  const ini = name.trim().split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase() || "?";
  if (url) {
    return <Image source={{ uri: url }} style={{ width: size, height: size, borderRadius: size / 2 }} />;
  }
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors.brand[500],
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <RNText style={{ color: "#fff", fontWeight: "700", fontSize: size * 0.38 }}>{ini}</RNText>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper.DEFAULT },
  center: { alignItems: "center", justifyContent: "center", flexGrow: 1 },
  btn: {
    minHeight: 52,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: space(6),
  },
  btnText: { fontSize: font.size.md, fontWeight: "700" },
  input: {
    minHeight: 50,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.paper.line,
    backgroundColor: colors.white,
    paddingHorizontal: space(4),
    fontSize: font.size.base,
    color: colors.navy.DEFAULT,
  },
  card: {
    backgroundColor: colors.paper.card,
    borderRadius: radius.xl,
    padding: space(4),
    borderWidth: 1,
    borderColor: colors.paper.line,
    ...shadow.card,
  },
});
