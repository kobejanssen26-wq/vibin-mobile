import Constants from "expo-constants";
import { getToken, setToken } from "@/lib/secure";

const API_BASE: string =
  (Constants.expoConfig?.extra?.apiBase as string | undefined) ??
  "https://vibin.be/api";

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

/** Registered by AuthContext so a 401 anywhere drops the session cleanly. */
let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(fn: (() => void) | null) {
  onUnauthorized = fn;
}

type Opts = Omit<RequestInit, "body"> & { body?: unknown; auth?: boolean };

export async function api<T>(path: string, opts: Opts = {}): Promise<T> {
  const headers: Record<string, string> = {
    "x-vibin-client": "mobile",
    accept: "application/json",
  };
  if (opts.headers) Object.assign(headers, opts.headers);

  let body: string | undefined;
  if (opts.body !== undefined) {
    headers["content-type"] = "application/json";
    body = JSON.stringify(opts.body);
  }

  if (opts.auth !== false) {
    const token = await getToken();
    if (token) headers.authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...opts,
    method: opts.method ?? "GET",
    headers,
    body,
  });

  if (res.status === 204) return undefined as T;

  const isJson = res.headers.get("content-type")?.includes("application/json");
  const payload = isJson ? await res.json() : await res.text();

  if (!res.ok) {
    if (res.status === 401 && !path.startsWith("/auth/")) {
      await setToken(null);
      onUnauthorized?.();
    }
    const err = (isJson ? payload : { message: payload }) as {
      error?: string;
      message?: string;
    };
    throw new ApiError(
      res.status,
      err.error ?? "error",
      err.message ?? "Something went wrong.",
    );
  }
  return payload as T;
}

export { API_BASE };
