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

/**
 * GET a URL now and every `ms` after (null = no timer). Skips while the tab is
 * hidden, refetches when it comes back into focus, never overlaps requests,
 * and redirects to /login on 401/403.
 */
export function usePoll<T>(url: string, ms: number | null = 5000, onAuthFail = "/login") {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const alive = useRef(true);
  const inFlight = useRef<Promise<T | null> | null>(null);
  const lastAt = useRef(0);

  const refresh = useCallback(() => {
    if (inFlight.current) return inFlight.current;
    lastAt.current = Date.now();
    const run = (async () => {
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
      } finally {
        inFlight.current = null;
      }
    })();
    inFlight.current = run;
    return run;
  }, [url, onAuthFail]);

  // First load + refetch on focus.
  useEffect(() => {
    alive.current = true;
    refresh();
    // Many tabs regaining focus at once is a burst; skip if we just fetched.
    const onVis = () => !document.hidden && Date.now() - lastAt.current > 10_000 && refresh();
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("focus", onVis);
    return () => {
      alive.current = false;
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("focus", onVis);
    };
  }, [refresh]);

  // Timer; the interval can change (or stop) as the page's needs change.
  useEffect(() => {
    if (ms == null) return;
    // Each tick lands +/-25% off the base, so hundreds of laptops that loaded
    // together (the draw opening) drift apart instead of hitting in lockstep.
    let id: ReturnType<typeof setTimeout>;
    const tick = () => {
      id = setTimeout(() => {
        if (!document.hidden) refresh();
        tick();
      }, ms * (0.75 + Math.random() * 0.5));
    };
    tick();
    return () => clearTimeout(id);
  }, [refresh, ms]);

  return { data, error, refresh };
}

/**
 * While `active`, ask the cached /api/draw switch (not the team's own data)
 * every `ms`; call `onChange` with the answer when it differs from `last`.
 * Many laptops waiting for the draw therefore share one cached answer.
 */
export function useDrawWatch(active: boolean, onOpen: () => void, ms = 10_000) {
  const cb = useRef(onOpen);
  useEffect(() => {
    cb.current = onOpen;
  });
  useEffect(() => {
    if (!active) return;
    let id: ReturnType<typeof setTimeout>;
    let stopped = false;
    const check = async () => {
      if (document.hidden) return;
      try {
        const r = await fetch("/api/draw");
        if (!r.ok) return;
        const d = (await r.json()) as { drawOpen: boolean; drawClosed: boolean };
        if (d.drawOpen && !d.drawClosed && !stopped) cb.current();
      } catch {}
    };
    const tick = () => {
      id = setTimeout(async () => {
        await check();
        if (!stopped) tick();
      }, ms * (0.75 + Math.random() * 0.5));
    };
    tick();
    const onVis = () => !document.hidden && check();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stopped = true;
      clearTimeout(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [active, ms]);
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
