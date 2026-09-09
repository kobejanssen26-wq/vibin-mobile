import { useCallback, useEffect, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Avatar, Loading, Text } from "@/components/ui";
import { api } from "@/api/client";
import { relativeTime } from "@/lib/format";
import { colors, radius, space } from "@/theme";
import type { MessageDTO } from "@/api/types";

export default function Chat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [msgs, setMsgs] = useState<MessageDTO[] | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<FlatList<MessageDTO>>(null);

  const load = useCallback(async () => {
    try {
      const { messages } = await api<{ messages: MessageDTO[] }>(`/groups/${id}/messages`);
      setMsgs(messages);
    } catch {
      /* keep last */
    }
  }, [id]);

  useEffect(() => {
    void load();
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [load]);

  const send = async () => {
    const body = text.trim();
    if (!body || busy) return;
    setBusy(true);
    setText("");
    try {
      await api(`/groups/${id}/messages`, { method: "POST", body: { body } });
      await load();
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper.DEFAULT }} edges={["bottom"]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={90}
      >
        {!msgs ? (
          <Loading />
        ) : (
          <FlatList
            ref={listRef}
            data={msgs}
            keyExtractor={(m) => m.id}
            contentContainerStyle={{ padding: space(4), gap: space(3), flexGrow: 1 }}
            onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
            ListEmptyComponent={
              <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: space(8) }}>
                <Text variant="h2">No messages yet</Text>
                <Text variant="muted" style={{ marginTop: space(1) }}>Match updates land here automatically. Say hi.</Text>
              </View>
            }
            renderItem={({ item: m }) =>
              m.kind === "system" ? (
                <Text variant="muted" style={{ alignSelf: "center", backgroundColor: colors.paper.soft, borderRadius: radius.pill, paddingHorizontal: space(3), paddingVertical: space(1), fontSize: 12, textAlign: "center" }}>
                  {m.body}
                </Text>
              ) : (
                <View style={{ flexDirection: m.isYou ? "row-reverse" : "row", gap: space(2), maxWidth: "84%", alignSelf: m.isYou ? "flex-end" : "flex-start" }}>
                  {!m.isYou ? <Avatar name={m.author?.displayName ?? "?"} url={m.author?.avatarUrl} size={28} /> : null}
                  <View style={{ alignItems: m.isYou ? "flex-end" : "flex-start" }}>
                    {!m.isYou ? <Text variant="muted" style={{ fontSize: 11, marginBottom: 2 }}>{m.author?.displayName}</Text> : null}
                    <View style={{ backgroundColor: m.isYou ? colors.brand[500] : colors.white, borderRadius: radius.lg, borderBottomRightRadius: m.isYou ? 4 : radius.lg, borderBottomLeftRadius: m.isYou ? radius.lg : 4, paddingHorizontal: space(3.5), paddingVertical: space(2.5), borderWidth: m.isYou ? 0 : 1, borderColor: colors.paper.line }}>
                      <Text style={{ color: m.isYou ? "#fff" : colors.navy.DEFAULT, lineHeight: 20 }}>{m.body}</Text>
                    </View>
                    <Text style={{ fontSize: 10, color: colors.navy[400], marginTop: 2 }}>{relativeTime(m.createdAt)}</Text>
                  </View>
                </View>
              )
            }
          />
        )}
        <View style={{ flexDirection: "row", gap: space(2), padding: space(3), borderTopWidth: 1, borderTopColor: colors.paper.line, backgroundColor: colors.paper.DEFAULT }}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Message the group…"
            placeholderTextColor={colors.navy[400]}
            style={{ flex: 1, minHeight: 46, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.paper.line, backgroundColor: colors.white, paddingHorizontal: space(4), color: colors.navy.DEFAULT }}
            maxLength={2000}
            onSubmitEditing={send}
          />
          <Pressable
            onPress={send}
            disabled={busy || !text.trim()}
            style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: colors.brand[500], alignItems: "center", justifyContent: "center", opacity: text.trim() ? 1 : 0.4 }}
          >
            <Text style={{ color: "#fff", fontSize: 18 }}>➤</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
