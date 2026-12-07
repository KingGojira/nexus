import { useEffect, useState } from "react";

const PREFIX = "nexus:";

export function loadRaw<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage full or unavailable — non-fatal */
  }
}

/** useState that survives restarts (localStorage, which Tauri's WebView persists). */
export function usePersistentState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => loadRaw(key, initial));
  useEffect(() => { save(key, value); }, [key, value]);
  return [value, setValue] as const;
}
