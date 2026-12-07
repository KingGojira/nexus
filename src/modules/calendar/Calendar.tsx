import { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Clock, ListTodo, Plus } from "lucide-react";
import { GlassCard, IconButton, PageHeader, SourceBadge, TextInput, cx } from "../../components/ui";
import { eventsStore, tasksStore } from "../../lib/data";
import { clock, uid } from "../../lib/format";
import { useSettings } from "../../lib/settings";
import { TaskList } from "./TaskList";

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
const COLORS = { accent: "rgb(var(--accent))", blue: "#38bdf8", emerald: "#34d399", amber: "#fbbf24" };

export default function Calendar() {
  const { settings } = useSettings();
  const events = eventsStore.use();
  const tasks = tasksStore.use();
  const [cursor, setCursor] = useState(() => { const d = new Date(); d.setDate(1); return d; });
  const [selected, setSelected] = useState(new Date());
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("10:00");

  const days = useMemo(() => {
    const first = new Date(cursor), start = new Date(first);
    start.setDate(1 - ((first.getDay() + 6) % 7)); // Monday-first grid
    return Array.from({ length: 42 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });
  }, [cursor]);

  const dayEvents = events.filter((e) => sameDay(new Date(e.start), selected)).sort((a, b) => a.start.localeCompare(b.start));
  const addEvent = () => {
    if (!title.trim()) return;
    const [h, m] = time.split(":").map(Number);
    const s = new Date(selected); s.setHours(h, m, 0, 0);
    const e = new Date(s); e.setHours(h + 1);
    eventsStore.set((ev) => [...ev, { id: uid(), title: title.trim(), start: s.toISOString(), end: e.toISOString(), color: "accent" }]);
    setTitle("");
  };
  const shift = (n: number) => setCursor((c) => new Date(c.getFullYear(), c.getMonth() + n, 1));

  return (
    <>
      <PageHeader title="Calendar & Tasks" subtitle={`${tasks.filter((t) => !t.done).length} open tasks · stored locally on this device`}>
        <SourceBadge live={false} label="Local · not synced" />
      </PageHeader>
      <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
        <GlassCard title={cursor.toLocaleDateString([], { month: "long", year: "numeric" })} icon={CalendarDays}
          action={<div className="flex gap-1.5"><IconButton icon={ChevronLeft} label="Previous month" onClick={() => shift(-1)} /><IconButton icon={ChevronRight} label="Next month" onClick={() => shift(1)} /></div>}>
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] tracking-wider text-white/35 uppercase">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <div key={d} className="py-1">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {days.map((d) => {
              const inMonth = d.getMonth() === cursor.getMonth(), isToday = sameDay(d, new Date()), isSel = sameDay(d, selected);
              const n = events.filter((e) => sameDay(new Date(e.start), d)).length;
              return (
                <button key={d.toISOString()} onClick={() => setSelected(d)}
                  className={cx("relative flex aspect-[1.25] flex-col items-center justify-center rounded-xl text-sm transition cursor-pointer",
                    isSel ? "accent-gradient text-white glow-ring" : isToday ? "bg-white/10 text-white" : "hover:bg-white/[.05]", !inMonth && !isSel && "text-white/20")}>
                  {d.getDate()}
                  {n > 0 && <span className="absolute bottom-1.5 flex gap-0.5">{Array.from({ length: Math.min(n, 3) }, (_, i) => <span key={i} className={cx("h-1 w-1 rounded-full", isSel ? "bg-white" : "bg-accent")} />)}</span>}
                </button>
              );
            })}
          </div>
        </GlassCard>
        <div className="flex flex-col gap-5">
          <GlassCard title={selected.toLocaleDateString([], { weekday: "long", month: "short", day: "numeric" })} icon={Clock} delay={60}>
            <ul className="mb-4 space-y-2">
              {dayEvents.map((e) => (
                <li key={e.id} className="group flex items-center gap-3 rounded-xl bg-white/[.03] px-3 py-2.5">
                  <span className="h-8 w-1 rounded-full" style={{ background: COLORS[e.color] }} />
                  <div className="flex-1"><div className="text-sm font-medium">{e.title}</div>
                    <div className="text-xs text-white/45">{clock(new Date(e.start), settings.use24h)} – {clock(new Date(e.end), settings.use24h)}</div></div>
                  <button onClick={() => eventsStore.set((ev) => ev.filter((x) => x.id !== e.id))} className="text-xs text-white/30 opacity-0 hover:text-rose-300 group-hover:opacity-100 cursor-pointer">Remove</button>
                </li>
              ))}
              {dayEvents.length === 0 && <li className="py-3 text-center text-sm text-white/35">Nothing scheduled.</li>}
            </ul>
            <form onSubmit={(e) => { e.preventDefault(); addEvent(); }} className="flex gap-2">
              <TextInput value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New event" aria-label="Event title" />
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="Event time" className="rounded-xl bg-white/5 px-2 text-sm ring-1 ring-white/10 outline-none [color-scheme:dark]" />
              <button type="submit" aria-label="Add event" className="grid w-10 shrink-0 place-items-center rounded-xl accent-gradient cursor-pointer"><Plus size={16} /></button>
            </form>
          </GlassCard>
          <GlassCard title="Tasks" icon={ListTodo} delay={120}><TaskList /></GlassCard>
        </div>
      </div>
    </>
  );
}
