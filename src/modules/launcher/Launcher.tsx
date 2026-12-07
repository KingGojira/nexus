import { useState } from "react";
import { Rocket, Search, ShieldCheck } from "lucide-react";
import { GlassCard, PageHeader, SourceBadge, TextInput, cx } from "../../components/ui";
import { isTauri } from "../../lib/native";
import { useLauncher, type LaunchResult } from "./useLauncher";
import { AppTile } from "./AppTile";

export default function Launcher() {
  const { apps, launch } = useLauncher();
  const [q, setQ] = useState("");
  const [result, setResult] = useState<LaunchResult | null>(null);
  const shown = apps.filter((a) => a.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHeader title="Launcher" subtitle="Open allow-listed applications. NEXUS never runs arbitrary commands.">
        <SourceBadge live={isTauri} label={isTauri ? "Native" : "Preview only"} />
      </PageHeader>
      <GlassCard title="Applications" icon={Rocket} action={
        <div className="relative w-56"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/35" />
          <TextInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter apps" aria-label="Filter apps" className="py-1.5 pl-8" /></div>
      }>
        {result && <div className={cx("mb-4 rounded-xl px-3 py-2 text-sm", result.ok ? "bg-emerald-500/10 text-emerald-200" : "bg-white/5 text-white/60")}>{result.message}</div>}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-2">
          {shown.map((a) => <AppTile key={a.id} app={a} onLaunch={async () => setResult(await launch(a))} />)}
          {shown.length === 0 && <p className="col-span-full py-8 text-center text-sm text-white/40">No allow-listed app matches “{q}”.</p>}
        </div>
      </GlassCard>
      <GlassCard className="mt-5" title="Security model" icon={ShieldCheck} delay={80}>
        <ul className="space-y-1.5 text-sm text-white/55">
          <li>• Apps are launched by <b className="text-white/80">id</b> only; the Rust backend maps ids to fixed app names and rejects anything else.</li>
          <li>• No shell is invoked and no user/AI text is passed as a command argument.</li>
          <li>• Launch requests ask for confirmation (toggle in Settings). Requests from the assistant always ask.</li>
          <li>• Extend the allowlist in <code className="text-accent-2">src-tauri/src/apps.rs</code>.</li>
        </ul>
      </GlassCard>
    </>
  );
}
