import { useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { tasksStore } from "../../lib/data";
import type { Task } from "../../lib/mock";
import { uid } from "../../lib/format";
import { TextInput, cx } from "../../components/ui";

const PRIO: Record<Task["priority"], string> = { high: "bg-rose-400", med: "bg-amber-400", low: "bg-sky-400" };

export function TaskList({ limit, compact }: { limit?: number; compact?: boolean }) {
  const tasks = tasksStore.use();
  const [title, setTitle] = useState("");
  const [prio, setPrio] = useState<Task["priority"]>("med");
  const sorted = [...tasks].sort((a, b) => Number(a.done) - Number(b.done));
  const shown = limit ? sorted.slice(0, limit) : sorted;
  const add = () => { if (!title.trim()) return; tasksStore.set((t) => [{ id: uid(), title: title.trim(), done: false, priority: prio }, ...t]); setTitle(""); };
  const toggle = (id: string) => tasksStore.set((t) => t.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));
  const remove = (id: string) => tasksStore.set((t) => t.filter((x) => x.id !== id));

  return (
    <div onClick={(e) => e.stopPropagation()}>
      <form onSubmit={(e) => { e.preventDefault(); add(); }} className="mb-3 flex gap-2">
        <TextInput value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a task…" aria-label="New task" className="py-2" />
        {!compact && (
          <select value={prio} onChange={(e) => setPrio(e.target.value as Task["priority"])} aria-label="Priority"
            className="rounded-xl bg-white/5 px-2 text-sm ring-1 ring-white/10 outline-none">
            <option value="high">High</option><option value="med">Medium</option><option value="low">Low</option>
          </select>
        )}
        <button type="submit" aria-label="Add task" className="grid w-10 shrink-0 place-items-center rounded-xl accent-gradient cursor-pointer"><Plus size={16} /></button>
      </form>
      <ul className="space-y-1">
        {shown.map((t) => (
          <li key={t.id} className="group flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-white/[.04]">
            <button onClick={() => toggle(t.id)} aria-label={t.done ? "Mark incomplete" : "Mark complete"}
              className={cx("grid h-5 w-5 shrink-0 place-items-center rounded-md ring-1 transition cursor-pointer", t.done ? "accent-gradient ring-transparent" : "ring-white/25 hover:ring-white/50")}>
              {t.done && <Check size={13} strokeWidth={3} />}
            </button>
            <span className={cx("h-1.5 w-1.5 shrink-0 rounded-full", PRIO[t.priority])} title={`${t.priority} priority`} />
            <span className={cx("flex-1 truncate text-sm", t.done ? "text-white/30 line-through" : "text-white/85")}>{t.title}</span>
            <button onClick={() => remove(t.id)} aria-label="Delete task" className="text-white/30 opacity-0 transition hover:text-rose-300 group-hover:opacity-100 cursor-pointer"><Trash2 size={14} /></button>
          </li>
        ))}
        {shown.length === 0 && <li className="py-4 text-center text-sm text-white/35">All clear.</li>}
      </ul>
    </div>
  );
}
