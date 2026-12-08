import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { toProblem, type Method, type Problem, type RequestOptions } from './api';
import { useApi } from './session';

export interface Loaded<T> {
  data?: T;
  problem?: Problem;
  loading: boolean;
  reload: () => void;
}

/* One version number for everything loaded on screen (UX proposal 13). After an approval, or when the person pulls
 * down to refresh, refreshAll() bumps it and every open list loads again at once, so a list shows the change the
 * moment the person acts. Loads in flight are counted so the pull-down spinner stops when they are done. */
let version = 0;
let inflight = 0;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

/** Load every open screen's data again: after an approval, or on pull to refresh. */
export function refreshAll() {
  version += 1;
  notify();
}

function useVersion(): number {
  const [v, setV] = useState(version);
  useEffect(() => {
    const l = () => setV(version);
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);
  return v;
}

/** True while any screen's data is loading: for the pull-down spinner. */
export function useLoadingAny(): boolean {
  const [busy, setBusy] = useState(inflight > 0);
  useEffect(() => {
    const l = () => setBusy(inflight > 0);
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);
  return busy;
}

function track<T>(p: Promise<T>): Promise<T> {
  inflight += 1;
  notify();
  return p.finally(() => {
    inflight -= 1;
    notify();
  });
}

/**
 * GET a path each time the screen comes into focus, so an approval made on
 * another screen shows at once. Pass null to wait (for an id not known yet).
 */
export function useGet<T>(path: string | null, query?: RequestOptions['query']): Loaded<T> {
  const api = useApi();
  const [data, setData] = useState<T>();
  const [problem, setProblem] = useState<Problem>();
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);
  const key = path ? `${path}?${JSON.stringify(query ?? {})}` : '';
  const v = useVersion();

  useFocusEffect(
    useCallback(() => {
      if (!path) return;
      let live = true;
      setLoading(true);
      track(api.get<T>(path, query))
        .then((v) => {
          if (!live) return;
          setData(v);
          setProblem(undefined);
        })
        .catch((e: unknown) => live && setProblem(toProblem(e)))
        .finally(() => live && setLoading(false));
      return () => {
        live = false;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [api, key, tick, v]),
  );
  return { data, problem, loading, reload: () => setTick((t) => t + 1) };
}

/** Like useGet, but for a screen that needs several calls at once. */
export function useLoad<T>(load: (api: ReturnType<typeof useApi>) => Promise<T>, key: string): Loaded<T> {
  const api = useApi();
  const [data, setData] = useState<T>();
  const [problem, setProblem] = useState<Problem>();
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);
  const fn = useRef(load);
  fn.current = load;
  const v = useVersion();
  useFocusEffect(
    useCallback(() => {
      if (!key) return;
      let live = true;
      setLoading(true);
      track(fn.current(api))
        .then((v) => {
          if (!live) return;
          setData(v);
          setProblem(undefined);
        })
        .catch((e: unknown) => live && setProblem(toProblem(e)))
        .finally(() => live && setLoading(false));
      return () => {
        live = false;
      };
    }, [api, key, tick, v]),
  );
  return { data, problem, loading, reload: () => setTick((t) => t + 1) };
}

/**
 * One action that moves the workflow on (approve, decline, start a step). Keeps
 * its own busy flag and the problem the API answered with, for ProblemBox.
 */
export function useAction() {
  const api = useApi();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem>();
  const run = useCallback(
    async <T,>(method: Method, path: string, body?: unknown, opts: Omit<RequestOptions, 'body'> = {}): Promise<T | undefined> => {
      setBusy(true);
      setProblem(undefined);
      try {
        return await api.request<T>(method, path, { ...opts, body: method === 'GET' ? undefined : (body ?? {}) });
      } catch (e) {
        setProblem(toProblem(e));
        return undefined;
      } finally {
        setBusy(false);
      }
    },
    [api],
  );
  return { run, busy, problem, setProblem, clear: () => setProblem(undefined) };
}

/** Lists come either as {items, next_cursor} or as a plain array. */
export function itemsOf<T>(d: { items?: T[] } | T[] | undefined | null): T[] {
  if (!d) return [];
  return Array.isArray(d) ? d : (d.items ?? []);
}

/** Pull down to load every open list again (UX proposal 13). The spinner shows until the loads are done. */
export function usePullToRefresh(): { refreshing: boolean; onRefresh: () => void } {
  const busy = useLoadingAny();
  const [pulled, setPulled] = useState(false);
  useEffect(() => {
    if (pulled && !busy) setPulled(false);
  }, [pulled, busy]);
  return {
    refreshing: pulled,
    onRefresh: () => {
      setPulled(true);
      refreshAll();
    },
  };
}
