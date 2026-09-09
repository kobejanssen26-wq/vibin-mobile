import * as SecureStore from "expo-secure-store";

/**
 * Token storage. Uses the OS keychain / keystore via expo-secure-store, with an
 * in-memory mirror so a hot read (every API call) doesn't hit native each time.
 */
const KEY = "vibin.session.token";
let cached: string | null | undefined;

export async function getToken(): Promise<string | null> {
  if (cached !== undefined) return cached;
  try {
    cached = (await SecureStore.getItemAsync(KEY)) ?? null;
  } catch {
    cached = null;
  }
  return cached;
}

export async function setToken(token: string | null): Promise<void> {
  cached = token;
  try {
    if (token) await SecureStore.setItemAsync(KEY, token);
    else await SecureStore.deleteItemAsync(KEY);
  } catch {
    // keychain unavailable (rare) — the in-memory value still works this session
  }
}
