import { useState } from "react";
import { Lock, Play, Plus, Trash2, Workflow, Zap } from "lucide-react";
import { Button, GlassCard, PageHeader, SourceBadge, TextInput, Toggle } from "../../components/ui";
import { automationsStore } from "../../lib/data";
import { uid } from "../../lib/format";
import { useConfirm } from "../../components/confirm";

export default function Automations() {
  const items = automationsStore.use();
  const confirm = useConfirm();
  const [name, setName] = useState(""); const [trigger, setTrigger] = useState(""); const [action, setAction] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const add = () => {
    if (!name.trim() || !trigger.trim() || !action.trim()) return;
    automationsStore.set((a) => [...a, { id: uid(), name: name.trim(), trigger: trigger.trim(), action: action.trim(), enabled: false }]);
    setName(""); setTrigger(""); setAction("");
  };
  const dryRun = async (id: string, n: string) => {
    if (!(await confirm({ title: `Run “${n}” now?`, body: "The automation engine isn't implemented yet, so this is a dry run: it records a timestamp and performs no system actions." }))) return;
    automationsStore.set((a) => a.map((x) => (x.id === id ? { ...x, lastRun: new Date().toLocaleString() } : x)));
    setNote(`Dry run of “${n}” recorded. No actions were executed.`);
  };
  return (
    <>
      <PageHeader title="Automation Center" subtitle="Define routines. The execution engine is not built yet — nothing here runs automatically.">
        <SourceBadge live={false} label="Definitions only" />
      </PageHeader>
      {note && <div className="mb-4 rounded-xl bg-white/5 px-4 py-2 text-sm text-white/65">{note}</div>}
      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          {items.map((a, i) => (
            <GlassCard key={a.id} delay={i * 50} className="!flex-row items-center gap-4">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/5 ring-1 ring-white/10"><Zap size={18} className={a.enabled ? "text-accent" : "text-white/35"} /></div>
              <div className="min-w-0 flex-1">
                <div className="font-medium">{a.name}</div>
                <div className="truncate text-xs text-white/45"><span className="text-accent-2">When</span> {a.trigger} → <span className="text-accent-2">do</span> {a.action}</div>
                {a.lastRun && <div className="mt-0.5 text-[11px] text-white/30">Last dry run {a.lastRun}</div>}
              </div>
              <Button onClick={() => dryRun(a.id, a.name)} title="Dry run"><Play size={13} /></Button>
              <Toggle checked={a.enabled} label={`Enable ${a.name}`} onChange={(v) => automationsStore.set((x) => x.map((y) => (y.id === a.id ? { ...y, enabled: v } : y)))} />
              <button aria-label={`Delete ${a.name}`} onClick={() => automationsStore.set((x) => x.filter((y) => y.id !== a.id))} className="text-white/25 hover:text-rose-300 cursor-pointer"><Trash2 size={15} /></button>
            </GlassCard>
          ))}
        </div>
        <div className="space-y-5">
          <GlassCard title="New automation" icon={Workflow}>
            <form onSubmit={(e) => { e.preventDefault(); add(); }} className="space-y-3">
              <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" aria-label="Automation name" />
              <TextInput value={trigger} onChange={(e) => setTrigger(e.target.value)} placeholder="When… (e.g. Daily 09:00)" aria-label="Trigger" />
              <TextInput value={action} onChange={(e) => setAction(e.target.value)} placeholder="Do… (e.g. Open Mail)" aria-label="Action" />
              <Button type="submit" variant="primary" className="w-full"><Plus size={15} /> Add automation</Button>
            </form>
          </GlassCard>
          <GlassCard title="Guardrails" icon={Lock} delay={60}>
            <p className="text-sm leading-relaxed text-white/55">When the engine lands, automations will only invoke typed, allow-listed native actions, and anything destructive will require your approval at run time.</p>
          </GlassCard>
        </div>
      </div>
    </>
  );
}
