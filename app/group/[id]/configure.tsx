import { useEffect, useMemo, useState } from "react";
import { Pressable, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Button, Field, Loading, Screen, Text } from "@/components/ui";
import { api, ApiError } from "@/api/client";
import { CATEGORY_ICON, colors, radius, space } from "@/theme";
import type { GroupDTO } from "@/api/types";

const CATS = Object.keys(CATEGORY_ICON);
const BUDGETS = [
  ["any", "Any"], ["free", "Free"], ["0_10", "€0–10"], ["10_25", "€10–25"],
  ["25_50", "€25–50"], ["50_100", "€50–100"], ["100_plus", "€100+"],
] as const;
const RADII = [5, 10, 25, 50];
const DATE_MODES = [
  ["unknown", "We don't know yet"], ["tonight", "Tonight"], ["tomorrow", "Tomorrow"],
  ["this_weekend", "This weekend"], ["this_week", "This week"], ["this_month", "This month"],
] as const;

export default function Configure() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const r = useRouter();
  const [group, setGroup] = useState<GroupDTO | null>(null);
  const [d, setD] = useState({
    allActivities: true,
    categories: [] as string[],
    locationLabel: "",
    radiusKm: 25,
    budgetBand: "any",
    dateMode: "unknown",
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<{ group: GroupDTO }>(`/groups/${id}`)
      .then(({ group }) => {
        setGroup(group);
        if (group.settings) {
          setD({
            allActivities: group.settings.allActivities,
            categories: group.settings.categories,
            locationLabel: group.settings.locationLabel ?? "",
            radiusKm: group.settings.radiusKm,
            budgetBand: group.settings.budgetBand,
            dateMode: group.settings.dateMode,
          });
        }
      })
      .catch(() => setErr("Could not load."))
      .finally(() => setLoading(false));
  }, [id]);

  const canStart = useMemo(() => d.allActivities || d.categories.length > 0, [d]);

  const save = async (): Promise<boolean> => {
    setBusy(true);
    setErr(null);
    try {
      await api(`/groups/${id}/settings`, {
        method: "PUT",
        body: {
          categories: d.allActivities ? [] : d.categories,
          allActivities: d.allActivities,
          locationLabel: d.locationLabel || null,
          lat: null,
          lng: null,
          radiusKm: d.radiusKm,
          budgetBand: d.budgetBand,
          dateMode: d.dateMode,
          dateSpecific: null,
          timeBand: "unknown",
          timeSpecific: null,
        },
      });
      return true;
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Could not save.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const start = async () => {
    if (!(await save())) return;
    setBusy(true);
    try {
      await api(`/groups/${id}/start`, { method: "POST", body: {} });
      r.replace(`/group/${id}/swipe`);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Could not start.");
      setBusy(false);
    }
  };

  if (loading) return <Screen scroll={false}><Loading /></Screen>;
  if (group && !group.isCreator) {
    return (
      <Screen>
        <Text variant="h2">Creator only</Text>
        <Text variant="muted" style={{ marginTop: space(2) }}>
          Only the group creator can change the setup. Ask them to start the swipe.
        </Text>
      </Screen>
    );
  }

  const chip = (on: boolean) => ({
    borderWidth: 1,
    borderColor: on ? colors.brand[500] : colors.paper.line,
    backgroundColor: on ? colors.brand[50] : colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: space(3.5),
    paddingVertical: space(2),
  });

  return (
    <Screen>
      <View style={{ gap: space(6) }}>
        <View style={{ gap: space(2) }}>
          <Text variant="h2">What kind of activities?</Text>
          <Pressable onPress={() => setD({ ...d, allActivities: !d.allActivities })} style={{ flexDirection: "row", alignItems: "center", gap: space(3), backgroundColor: colors.paper.soft, borderRadius: radius.md, padding: space(3) }}>
            <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: colors.brand[500], backgroundColor: d.allActivities ? colors.brand[500] : "transparent", alignItems: "center", justifyContent: "center" }}>
              {d.allActivities ? <Text style={{ color: "#fff", fontWeight: "800" }}>✓</Text> : null}
            </View>
            <Text style={{ fontWeight: "700" }}>All activities</Text>
          </Pressable>
          {!d.allActivities ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space(2) }}>
              {CATS.map((c) => {
                const on = d.categories.includes(c);
                return (
                  <Pressable key={c} onPress={() => setD({ ...d, categories: on ? d.categories.filter((x) => x !== c) : [...d.categories, c] })} style={chip(on)}>
                    <Text style={{ fontWeight: "600", fontSize: 13 }}>{CATEGORY_ICON[c]} {c.replace("_", " ")}</Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}
        </View>

        <View style={{ gap: space(3) }}>
          <Text variant="h2">Where?</Text>
          <Field label="City or postcode" placeholder="Antwerpen" value={d.locationLabel} onChangeText={(v) => setD({ ...d, locationLabel: v })} />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space(2) }}>
            {RADII.map((km) => (
              <Pressable key={km} onPress={() => setD({ ...d, radiusKm: km })} style={chip(d.radiusKm === km)}>
                <Text style={{ fontWeight: "600", fontSize: 13 }}>Within {km} km</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={{ gap: space(2) }}>
          <Text variant="h2">Budget per person</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space(2) }}>
            {BUDGETS.map(([v, label]) => (
              <Pressable key={v} onPress={() => setD({ ...d, budgetBand: v })} style={chip(d.budgetBand === v)}>
                <Text style={{ fontWeight: "600", fontSize: 13 }}>{label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={{ gap: space(2) }}>
          <Text variant="h2">When?</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space(2) }}>
            {DATE_MODES.map(([v, label]) => (
              <Pressable key={v} onPress={() => setD({ ...d, dateMode: v })} style={chip(d.dateMode === v)}>
                <Text style={{ fontWeight: "600", fontSize: 13 }}>{label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {err ? <Text style={{ color: colors.danger[600] }}>{err}</Text> : null}
        <View style={{ gap: space(2) }}>
          <Button title="Save & start swiping →" onPress={start} loading={busy} disabled={!canStart} />
          <Button title="Save and come back later" kind="ghost" onPress={async () => { if (await save()) r.back(); }} />
        </View>
      </View>
    </Screen>
  );
}
