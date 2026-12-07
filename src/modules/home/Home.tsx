import { useEffect, useState } from "react";
import { ArrowRight, ArrowUp, CalendarClock, CloudSun, Cpu, FolderKanban, ListTodo, Music2, Rocket, Workflow } from "lucide-react";
import { Bar, GlassCard, Ring, SourceBadge, Sparkline } from "../../components/ui";
import { useSettings } from "../../lib/settings";
import { useNavigate } from "../../lib/nav";
import { clock, greeting } from "../../lib/format";
import { useSystemStats } from "../../lib/useSystemStats";
import { automationsStore, eventsStore, projectsStore, tasksStore } from "../../lib/data";
import { sampleWeather } from "../../lib/mock";
import { NowPlaying } from "../music/NowPlaying";
import { TaskList } from "../calendar/TaskList";
import { Orb } from "../assistant/Assistant";
import { useChat } from "../assistant/useChat";
import { useLauncher } from "../launcher/useLauncher";
import { AppTile } from "../launcher/AppTile";

const More = ({ onClick }: { onClick: () => void }) => (
  <button onClick={(e) => { e.stopPropagation(); onClick(); }} className="flex items-center gap-1 text-xs text-white/40 transition hover:text-white cursor-pointer">Open <ArrowRight size={12} /></button>
);

export default function Home() {
  const { settings } = useSettings();
  const go = useNavigate();
  const { stats, cpuHistory, live } = useSystemStats();
  const tasks = tasksStore.use(), events = eventsStore.use(), projects = projectsStore.use(), autos = automationsStore.use();
  const { send } = useChat();
  const { apps, launch } = useLauncher();
  const [now, setNow] = useState(new Date());
  const [ask, setAsk] = useState("");
  const [launchMsg, setLaunchMsg] = useState<string | null>(null);
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 30_000); return () => clearInterval(id); }, []);

  const open = tasks.filter((t) => !t.done).length;
  const todays = events.filter((e) => new Date(e.start).toDateString() === now.toDateString()).sort((a, b) => a.start.localeCompare(b.start));
  const temp = (c: number) => settings.temperatureUnit === "C" ? `${c}°` : `${Math.round(c * 9 / 5 + 32)}°`;
  const mem = stats ? (stats.mem_used / stats.mem_total) * 100 : 0;

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-12">
      {/* Hero */}
      <GlassCard className="relative overflow-hidden md:col-span-2 xl:col-span-8">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[rgb(var(--accent)/.25)] blur-3xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <Orb size={88} active />
          <div className="flex-1">
            <div className="text-sm text-white/45">{now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" })} · {clock(now, settings.use24h)}</div>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight md:text-4xl">{greeting(now)}, <span className="accent-text-gradient">{settings.userName}</span>.</h1>
            <p className="mt-2 text-sm text-white/55">{open} open task{open === 1 ? "" : "s"} · {todays.length} event{todays.length === 1 ? "" : "s"} today · {autos.filter((a) => a.enabled).length} automations defined</p>
          </div>
        </div>
        <form className="relative mt-6 flex items-center gap-2 rounded-2xl bg-black/30 p-1.5 ring-1 ring-white/10 focus-within:ring-[rgb(var(--accent)/.5)]"
          onSubmit={(e) => { e.preventDefault(); if (!ask.trim()) return; send(ask); setAsk(""); go("assistant"); }}>
          <input value={ask} onChange={(e) => setAsk(e.target.value)} placeholder="Ask NEXUS… try “add task book dentist” or “open music”" aria-label="Quick ask"
            className="flex-1 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-white/30" />
          <button type="submit" aria-label="Send to assistant" className="grid h-9 w-9 place-items-center rounded-xl accent-gradient cursor-pointer"><ArrowUp size={16} /></button>
        </form>
      </GlassCard>

      {/* Weather (mock) */}
      <GlassCard className="xl:col-span-4" title="Weather" icon={CloudSun} delay={40} action={<SourceBadge live={false} />}>
        <div className="flex flex-1 items-center justify-between">
          <div>
            <div className="text-5xl font-light tabular-nums">{temp(sampleWeather.tempC)}</div>
            <div className="mt-1 text-sm text-white/55">{sampleWeather.condition}</div>
            <div className="text-xs text-white/35">{sampleWeather.location} · H {temp(sampleWeather.high)} L {temp(sampleWeather.low)}</div>
          </div>
          <CloudSun size={72} strokeWidth={1.2} className="text-accent-2 opacity-80" />
        </div>
        <p className="mt-3 text-[11px] text-white/30">Weather provider not connected.</p>
      </GlassCard>

      {/* System */}
      <GlassCard className="xl:col-span-4" title="System" icon={Cpu} delay={80} onClick={() => go("system")}
        action={<div className="flex items-center gap-2"><SourceBadge live={live} label={live ? "Live" : "Simulated"} /></div>}>
        <div className="flex items-center gap-5">
          <Ring value={stats?.cpu_percent ?? 0} size={92} label={<div className="text-center"><div className="text-lg">{Math.round(stats?.cpu_percent ?? 0)}%</div><div className="text-[9px] tracking-widest text-white/40">CPU</div></div>} />
          <div className="flex-1 space-y-3 text-xs">
            <div><div className="mb-1 flex justify-between text-white/50"><span>Memory</span><span className="tabular-nums">{Math.round(mem)}%</span></div><Bar value={mem} /></div>
            <div><div className="mb-1 flex justify-between text-white/50"><span>Disk</span><span className="tabular-nums">{stats ? Math.round((stats.disk_used / stats.disk_total) * 100) : 0}%</span></div><Bar value={stats ? (stats.disk_used / stats.disk_total) * 100 : 0} /></div>
          </div>
        </div>
        <Sparkline data={cpuHistory} height={44} className="mt-4" />
      </GlassCard>

      {/* Music */}
      <GlassCard className="xl:col-span-4" title="Now playing" icon={Music2} delay={120} action={<div className="flex items-center gap-3"><SourceBadge live={false} /><More onClick={() => go("music")} /></div>}>
        <NowPlaying />
      </GlassCard>

      {/* Agenda */}
      <GlassCard className="xl:col-span-4" title="Today" icon={CalendarClock} delay={160} action={<More onClick={() => go("calendar")} />}>
        <ul className="space-y-2.5">
          {todays.slice(0, 4).map((e) => {
            const past = new Date(e.end) < now, current = new Date(e.start) <= now && !past;
            return (
              <li key={e.id} className={`flex items-center gap-3 ${past ? "opacity-40" : ""}`}>
                <div className="w-16 text-xs tabular-nums text-white/45">{clock(new Date(e.start), settings.use24h)}</div>
                <div className={`h-8 w-[3px] rounded-full ${current ? "accent-gradient glow-ring" : "bg-white/15"}`} />
                <div className="flex-1 truncate text-sm">{e.title}</div>
                {current && <span className="text-[10px] font-semibold tracking-wider text-accent uppercase">Now</span>}
              </li>
            );
          })}
          {todays.length === 0 && <li className="py-4 text-center text-sm text-white/35">No events today.</li>}
        </ul>
      </GlassCard>

      {/* Tasks */}
      <GlassCard className="xl:col-span-5" title={`Tasks · ${open} open`} icon={ListTodo} delay={200} action={<More onClick={() => go("calendar")} />}>
        <TaskList limit={5} compact />
      </GlassCard>

      {/* Quick launch */}
      <GlassCard className="xl:col-span-7" title="Quick launch" icon={Rocket} delay={240} action={<More onClick={() => go("launcher")} />}>
        <div className="grid grid-cols-4 gap-1 sm:grid-cols-6">
          {apps.slice(0, 12).map((a) => <AppTile key={a.id} app={a} small onLaunch={async () => setLaunchMsg((await launch(a)).message)} />)}
        </div>
        {launchMsg && <p className="mt-2 text-xs text-white/45">{launchMsg}</p>}
      </GlassCard>

      {/* Projects */}
      <GlassCard className="xl:col-span-7" title="Active projects" icon={FolderKanban} delay={280} onClick={() => go("projects")}>
        <div className="space-y-4">
          {projects.filter((p) => p.status === "active").slice(0, 3).map((p) => (
            <div key={p.id}>
              <div className="mb-1.5 flex justify-between text-sm"><span>{p.name}</span><span className="tabular-nums text-white/45">{p.progress}%</span></div>
              <Bar value={p.progress} />
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Automations */}
      <GlassCard className="xl:col-span-5" title="Automations" icon={Workflow} delay={320} onClick={() => go("automations")} action={<SourceBadge live={false} label="Not running" />}>
        <ul className="space-y-2">
          {autos.slice(0, 3).map((a) => (
            <li key={a.id} className="flex items-center gap-3 text-sm">
              <span className={`h-2 w-2 rounded-full ${a.enabled ? "bg-accent glow-ring" : "bg-white/20"}`} />
              <span className="flex-1 truncate">{a.name}</span>
              <span className="text-xs text-white/35">{a.trigger}</span>
            </li>
          ))}
        </ul>
      </GlassCard>
    </div>
  );
}
