import { Activity, Clock, Cpu, HardDrive, MemoryStick, Server } from "lucide-react";
import { Bar, GlassCard, PageHeader, Ring, SourceBadge, Sparkline } from "../../components/ui";
import { useSystemStats } from "../../lib/useSystemStats";
import { bytes, duration } from "../../lib/format";

export default function System() {
  const { stats: s, cpuHistory, live, error } = useSystemStats(1500);
  const mem = s ? (s.mem_used / s.mem_total) * 100 : 0;
  const disk = s ? (s.disk_used / s.disk_total) * 100 : 0;
  return (
    <>
      <PageHeader title="System" subtitle={live ? `${s?.host_name ?? ""} · ${s?.os_name ?? ""}` : "Browser preview — values are simulated. Run the desktop app for real metrics."}>
        <SourceBadge live={live} label={live ? "Live" : "Simulated"} />
      </PageHeader>
      {error && <div className="mb-4 rounded-xl bg-rose-500/10 px-4 py-2 text-sm text-rose-200">Failed to read system stats: {error}</div>}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { t: "CPU", i: Cpu, v: s?.cpu_percent ?? 0, sub: `${s?.cpu_count ?? "–"} cores` },
          { t: "Memory", i: MemoryStick, v: mem, sub: s ? `${bytes(s.mem_used)} / ${bytes(s.mem_total)}` : "–" },
          { t: "Disk", i: HardDrive, v: disk, sub: s ? `${bytes(s.disk_total - s.disk_used)} free` : "–" },
        ].map((c, k) => (
          <GlassCard key={c.t} title={c.t} icon={c.i} delay={k * 60}>
            <div className="flex items-center gap-4"><Ring value={c.v} size={84} /><div className="text-sm text-white/55">{c.sub}</div></div>
          </GlassCard>
        ))}
        <GlassCard title="Uptime" icon={Clock} delay={180}>
          <div className="text-3xl font-semibold tabular-nums">{s ? duration(s.uptime_secs) : "–"}</div>
          <div className="mt-1 text-sm text-white/50">{s?.process_count ?? "–"} processes</div>
        </GlassCard>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <GlassCard className="lg:col-span-2" title="CPU load history" icon={Activity} delay={220}
          action={<span className="text-xs tabular-nums text-white/50">{(s?.cpu_percent ?? 0).toFixed(1)}%</span>}>
          <Sparkline data={cpuHistory} height={160} />
        </GlassCard>
        <GlassCard title="Machine" icon={Server} delay={260}>
          <dl className="space-y-3 text-sm">
            {[["Processor", s?.cpu_brand], ["Host", s?.host_name], ["OS", s?.os_name]].map(([k, v]) => (
              <div key={k}><dt className="text-[11px] tracking-wider text-white/35 uppercase">{k}</dt><dd className="truncate text-white/80">{v ?? "–"}</dd></div>
            ))}
            <div><dt className="mb-1.5 text-[11px] tracking-wider text-white/35 uppercase">Memory pressure</dt><Bar value={mem} /></div>
          </dl>
        </GlassCard>
      </div>
    </>
  );
}
