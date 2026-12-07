"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export async function api<T = { ok: true }>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(path, {
    method: body === undefined ? "GET" : "POST",
    headers: body === undefined ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error ?? "Something went wrong", res.status);
  return data as T;
}

/** GET a URL now and every `ms` after. Redirects to /login on 401/403. */
export function usePoll<T>(url: string, ms = 4000, onAuthFail = "/login") {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const alive = useRef(true);

  const refresh = useCallback(async () => {
    try {
      const d = await api<T>(url);
      if (alive.current) {
        setData(d);
        setError(null);
      }
      return d;
    } catch (e) {
      if (e instanceof ApiError && (e.status === 401 || e.status === 403)) {
        window.location.href = onAuthFail;
        return null;
      }
      if (alive.current) setError((e as Error).message);
      return null;
    }
  }, [url, onAuthFail]);

  useEffect(() => {
    alive.current = true;
    // Polling subscription: refresh() only sets state after the fetch resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
    const id = setInterval(() => {
      if (!document.hidden) refresh();
    }, ms);
    return () => {
      alive.current = false;
      clearInterval(id);
    };
  }, [refresh, ms]);

  return { data, error, refresh, setData };
}

export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

export async function logout() {
  await api("/api/logout", {});
  window.location.href = "/login";
}
