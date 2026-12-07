import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { loadRaw, save } from "./storage";

export type Accent = "violet" | "blue" | "cyan" | "rose";

export interface Settings {
  userName: string;
  accent: Accent;
  glow: boolean;
  reducedMotion: boolean;
  compactSidebar: boolean;
  use24h: boolean;
  temperatureUnit: "C" | "F";
  confirmSystemActions: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  userName: "Operator",
  accent: "violet",
  glow: true,
  reducedMotion: false,
  compactSidebar: false,
  use24h: false,
  temperatureUnit: "C",
  confirmSystemActions: true,
};

export function mergeSettings(stored: Partial<Settings> | null): Settings {
  return { ...DEFAULT_SETTINGS, ...(stored ?? {}) };
}

interface Ctx {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  reset: () => void;
}
const SettingsContext = createContext<Ctx | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => mergeSettings(loadRaw("settings", null)));

  useEffect(() => {
    save("settings", settings);
    const el = document.documentElement;
    el.dataset.accent = settings.accent;
    el.dataset.glow = settings.glow ? "on" : "off";
    el.dataset.motion = settings.reducedMotion ? "reduced" : "full";
  }, [settings]);

  const value = useMemo<Ctx>(
    () => ({
      settings,
      update: (patch) => setSettings((s) => ({ ...s, ...patch })),
      reset: () => setSettings(DEFAULT_SETTINGS),
    }),
    [settings],
  );
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used inside SettingsProvider");
  return ctx;
}
