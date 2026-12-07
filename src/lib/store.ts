import { useSyncExternalStore } from "react";
import { loadRaw, save } from "./storage";

/** Minimal persisted store shared across modules (e.g. assistant can add tasks). */
export function createStore<T>(key: string, initial: T) {
  let state: T = loadRaw(key, initial);
  const subs = new Set<() => void>();
  const api = {
    get: () => state,
    set: (next: T | ((s: T) => T)) => {
      state = typeof next === "function" ? (next as (s: T) => T)(state) : next;
      save(key, state);
      subs.forEach((f) => f());
    },
    subscribe: (f: () => void) => { subs.add(f); return () => subs.delete(f); },
    use: () => useSyncExternalStore(api.subscribe, api.get),
  };
  return api;
}
