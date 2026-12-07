import { useState } from "react";
import { FolderKanban, Plus, Trash2, X } from "lucide-react";
import { Bar, Button, GlassCard, PageHeader, SourceBadge, TextInput, cx } from "../../components/ui";
import { projectsStore } from "../../lib/data";
import type { Project } from "../../lib/mock";
import { uid } from "../../lib/format";
import { useConfirm } from "../../components/confirm";

const STATUS: Record<Project["status"], string> = { active: "text-emerald-300 bg-emerald-400/10", paused: "text-amber-300 bg-amber-400/10", done: "text-sky-300 bg-sky-400/10" };
const FILTERS = ["all", "active", "paused", "done"] as const;

export default function Projects() {
  const projects = projectsStore.use();
  const confirm = useConfirm();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState(""); const [desc, setDesc] = useState("");
  const upd = (id: string, p: Partial<Project>) => projectsStore.set((ps) => ps.map((x) => (x.id === id ? { ...x, ...p, updated: new Date().toISOString().slice(0, 10) } : x)));
  const create = () => {
    if (!name.trim()) return;
    projectsStore.set((ps) => [{ id: uid(), name: name.trim(), description: desc.trim(), progress: 0, status: "active", tags: [], updated: new Date().toISOString().slice(0, 10) }, ...ps]);
    setName(""); setDesc(""); setCreating(false);
  };
  const remove = async (p: Project) => {
    if (await confirm({ title: `Delete “${p.name}”?`, body: "This removes the project from NEXUS. It can't be undone.", confirmLabel: "Delete", danger: true }))
      projectsStore.set((ps) => ps.filter((x) => x.id !== p.id));
  };
  const shown = projects.filter((p) => filter === "all" || p.status === filter);

  return (
    <>
      <PageHeader title="Projects" subtitle="Track what you're building. Stored locally.">
        <SourceBadge live={false} label="Local · sample seed" />
        <Button variant="primary" onClick={() => setCreating((c) => !c)}>{creating ? <X size={15} /> : <Plus size={15} />} {creating ? "Cancel" : "New project"}</Button>
      </PageHeader>
      {creating && (
        <GlassCard className="mb-5">
          <form onSubmit={(e) => { e.preventDefault(); create(); }} className="flex flex-wrap gap-3">
            <TextInput autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Project name" aria-label="Project name" className="flex-1 min-w-[180px]" />
            <TextInput value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Short description" aria-label="Description" className="flex-[2] min-w-[220px]" />
            <Button type="submit" variant="primary">Create</Button>
          </form>
        </GlassCard>
      )}
      <div className="mb-4 flex gap-1.5">
        {FILTERS.map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={cx("rounded-full px-3.5 py-1.5 text-xs capitalize transition cursor-pointer", filter === f ? "accent-gradient text-white" : "bg-white/5 text-white/55 hover:text-white")}>{f}</button>
        ))}
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((p, i) => (
          <GlassCard key={p.id} delay={i * 50} className="group">
            <div className="mb-3 flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-white/5 ring-1 ring-white/10"><FolderKanban size={18} className="text-accent" /></div>
                <div><div className="font-semibold">{p.name}</div><div className="text-xs text-white/40">Updated {p.updated}</div></div>
              </div>
              <button onClick={() => remove(p)} aria-label={`Delete ${p.name}`} className="text-white/25 opacity-0 transition hover:text-rose-300 group-hover:opacity-100 cursor-pointer"><Trash2 size={15} /></button>
            </div>
            <p className="mb-4 min-h-[2.5rem] text-sm text-white/55">{p.description || "No description."}</p>
            <div className="mb-1.5 flex justify-between text-xs text-white/45"><span>Progress</span><span className="tabular-nums">{p.progress}%</span></div>
            <Bar value={p.progress} />
            <input type="range" min={0} max={100} step={5} value={p.progress} aria-label={`${p.name} progress`} onChange={(e) => upd(p.id, { progress: Number(e.target.value) })}
              className="mt-2 w-full accent-[rgb(var(--accent))] opacity-0 transition group-hover:opacity-100 cursor-pointer" />
            <div className="mt-2 flex items-center justify-between">
              <div className="flex gap-1.5">{p.tags.map((t) => <span key={t} className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-white/50">#{t}</span>)}</div>
              <select value={p.status} onChange={(e) => upd(p.id, { status: e.target.value as Project["status"] })} aria-label="Status"
                className={cx("rounded-full px-2.5 py-1 text-[11px] font-medium capitalize outline-none cursor-pointer", STATUS[p.status])}>
                <option value="active">active</option><option value="paused">paused</option><option value="done">done</option>
              </select>
            </div>
          </GlassCard>
        ))}
        {shown.length === 0 && <p className="col-span-full py-10 text-center text-sm text-white/40">No {filter} projects.</p>}
      </div>
    </>
  );
}
