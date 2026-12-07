import type { ReactNode } from "react";
import { Info, Palette, RotateCcw, Shield, User } from "lucide-react";
import { Button, GlassCard, PageHeader, TextInput, Toggle, cx } from "../../components/ui";
import { useSettings, type Accent } from "../../lib/settings";
import { useConfirm } from "../../components/confirm";
import { isTauri } from "../../lib/native";

const ACCENTS: { id: Accent; from: string; to: string }[] = [
  { id: "violet", from: "#8b5cf6", to: "#38bdf8" }, { id: "blue", from: "#3b82f6", to: "#22d3ee" },
  { id: "cyan", from: "#22d3ee", to: "#8b5cf6" }, { id: "rose", from: "#f43f5e", to: "#a855f7" },
];

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-6 border-b border-white/5 py-3.5 last:border-0">
      <div><div className="text-sm">{label}</div>{hint && <div className="text-xs text-white/40">{hint}</div>}</div>
      {children}
    </div>
  );
}

export default function SettingsPage() {
  const { settings: s, update, reset } = useSettings();
  const confirm = useConfirm();
  const resetAll = async () => {
    if (!(await confirm({ title: "Reset all local data?", body: "This clears settings, tasks, events, projects, automations and chat history stored by NEXUS on this device.", confirmLabel: "Reset", danger: true }))) return;
    Object.keys(localStorage).filter((k) => k.startsWith("nexus:")).forEach((k) => localStorage.removeItem(k));
    location.reload();
  };
  return (
    <>
      <PageHeader title="Settings" subtitle="Saved automatically on this device." />
      <div className="grid gap-5 lg:grid-cols-2">
        <GlassCard title="Profile" icon={User}>
          <Row label="Display name" hint="Used in greetings"><TextInput value={s.userName} onChange={(e) => update({ userName: e.target.value })} aria-label="Display name" className="w-48" /></Row>
          <Row label="24-hour clock"><Toggle checked={s.use24h} onChange={(v) => update({ use24h: v })} label="24-hour clock" /></Row>
          <Row label="Temperature unit">
            <div className="flex rounded-xl bg-white/5 p-1 ring-1 ring-white/10">
              {(["C", "F"] as const).map((u) => <button key={u} onClick={() => update({ temperatureUnit: u })} className={cx("rounded-lg px-3 py-1 text-sm cursor-pointer", s.temperatureUnit === u ? "accent-gradient" : "text-white/50")}>°{u}</button>)}
            </div>
          </Row>
        </GlassCard>
        <GlassCard title="Appearance" icon={Palette} delay={60}>
          <Row label="Accent">
            <div className="flex gap-2">
              {ACCENTS.map((a) => <button key={a.id} onClick={() => update({ accent: a.id })} aria-label={`${a.id} accent`} aria-pressed={s.accent === a.id}
                className={cx("h-8 w-8 rounded-full transition cursor-pointer", s.accent === a.id ? "ring-2 ring-white ring-offset-2 ring-offset-black" : "opacity-70 hover:opacity-100")}
                style={{ background: `linear-gradient(135deg, ${a.from}, ${a.to})` }} />)}
            </div>
          </Row>
          <Row label="Glow effects"><Toggle checked={s.glow} onChange={(v) => update({ glow: v })} label="Glow effects" /></Row>
          <Row label="Reduce motion"><Toggle checked={s.reducedMotion} onChange={(v) => update({ reducedMotion: v })} label="Reduce motion" /></Row>
          <Row label="Compact sidebar"><Toggle checked={s.compactSidebar} onChange={(v) => update({ compactSidebar: v })} label="Compact sidebar" /></Row>
        </GlassCard>
        <GlassCard title="Safety" icon={Shield} delay={120}>
          <Row label="Confirm system actions" hint="Ask before launching apps you click. Assistant requests always ask.">
            <Toggle checked={s.confirmSystemActions} onChange={(v) => update({ confirmSystemActions: v })} label="Confirm system actions" />
          </Row>
          <Row label="AI shell access" hint="Not available by design. The assistant can only propose typed, allow-listed actions."><span className="text-xs text-white/40">Disabled</span></Row>
          <Row label="API keys" hint="No external AI providers are configured. Keys will live in the macOS Keychain, never in code."><span className="text-xs text-white/40">None</span></Row>
        </GlassCard>
        <GlassCard title="About" icon={Info} delay={180}>
          <Row label="Version"><span className="text-sm text-white/55">0.1.0 — Milestone 1</span></Row>
          <Row label="Runtime"><span className="text-sm text-white/55">{isTauri ? "Tauri (native)" : "Browser preview"}</span></Row>
          <div className="flex gap-2 pt-4">
            <Button onClick={reset}><RotateCcw size={14} /> Reset settings</Button>
            <Button variant="danger" onClick={resetAll}>Reset all data</Button>
          </div>
        </GlassCard>
      </div>
    </>
  );
}
