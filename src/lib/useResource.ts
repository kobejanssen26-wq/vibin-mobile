import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import { api } from "@/api/client";

/**
 * Fetch + optional poll for a JSON endpoint. `key` re-fetches on change.
 * Polls only while the app is foregrounded; refetches on foreground.
 */
export function useResource<T>(path: string | null, opts: { pollMs?: number } = {}) {
  const { pollMs } = opts;
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const alive = useRef(true);

  const load = useCallback(async () => {
    if (!path) return;
    try {
      const res = await api<T>(path);
      if (alive.current) {
        setData(res);
        setError(null);
      }
    } catch (e) {
      if (alive.current)
        setError(e instanceof Error ? e.message : "Could not load.");
    } finally {
      if (alive.current) setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    alive.current = true;
    setLoading(true);
    void load();
    let id: ReturnType<typeof setInterval> | undefined;
    if (pollMs) {
      id = setInterval(() => {
        if (AppState.currentState === "active") void load();
      }, pollMs);
    }
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") void load();
    });
    return () => {
      alive.current = false;
      if (id) clearInterval(id);
      sub.remove();
    };
  }, [load, pollMs]);

  return { data, error, loading, reload: load };
}
