/**
 * The single bridge between the UI and native (Rust) code.
 * Every call is a typed, named command — never a raw shell string.
 * Outside Tauri (plain browser dev) every function returns null and the UI
 * must fall back to clearly labelled mock data.
 */
export const isTauri = typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
/** macOS native window: the overlay title bar draws traffic lights over our top-left corner. */
export const isMacNative = isTauri && /Mac/i.test(navigator.userAgent);

async function call<T>(cmd: string, args?: Record<string, unknown>): Promise<T | null> {
  if (!isTauri) return null;
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<T>(cmd, args);
}

export interface SystemStats {
  cpu_percent: number;
  cpu_count: number;
  cpu_brand: string;
  mem_used: number;
  mem_total: number;
  disk_used: number;
  disk_total: number;
  uptime_secs: number;
  os_name: string;
  host_name: string;
  process_count: number;
}

export interface AllowedApp {
  id: string;
  name: string;
}

export const native = {
  systemStats: () => call<SystemStats>("system_stats"),
  allowedApps: () => call<AllowedApp[]>("allowed_apps"),
  /** Launches an app by allowlist id only. Rust rejects unknown ids. */
  launchApp: (id: string) => call<void>("launch_app", { id }),
};
