import { useMemo, useState } from "react";
import { CornerDownLeft, Search } from "lucide-react";
import { MODULES } from "../modules/registry";
import { useNavigate } from "../lib/nav";
import { useSettings, type Accent } from "../lib/settings";
import { cx } from "./ui";

interface Cmd { id: string; label: string; hint: string; run: () => void }

export function CommandPalette({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const { settings, update } = useSettings();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);

  const cmds = useMemo<Cmd[]>(() => [
    ...MODULES.map((m, i) => ({ id: `go-${m.id}`, label: `Go to ${m.label}`, hint: i < 9 ? `⌘${i + 1}` : "", run: () => navigate(m.id) })),
    { id: "glow", label: `${settings.glow ? "Disable" : "Enable"} glow effects`, hint: "Theme", run: () => update({ glow: !settings.glow }) },
    { id: "clock", label: `Use ${settings.use24h ? "12" : "24"}-hour clock`, hint: "Setting", run: () => update({ use24h: !settings.use24h }) },
    ...(["violet", "blue", "cyan", "rose"] as Accent[]).map((a) => ({ id: `accent-${a}`, label: `Accent: ${a}`, hint: "Theme", run: () => update({ accent: a }) })),
  ], [navigate, settings, update]);

  const results = cmds.filter((c) => c.label.toLowerCase().includes(q.toLowerCase()));
  const run = (c?: Cmd) => { if (c) { c.run(); onClose(); } };

  return (
    <div className="fixed inset-0 z-40 flex justify-center bg-black/50 pt-[14vh] backdrop-blur-sm" onClick={onClose}>
      <div role="dialog" aria-label="Command palette" className="glass animate-fade-up h-fit w-[560px] max-w-[92vw] overflow-hidden rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-white/5 px-4">
          <Search size={17} className="text-white/40" />
          <input autoFocus value={q} placeholder="Type a command…" aria-label="Command"
            onChange={(e) => { setQ(e.target.value); setSel(0); }}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(s + 1, results.length - 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
              if (e.key === "Enter") run(results[sel]);
            }}
            className="h-14 flex-1 bg-transparent text-[15px] outline-none placeholder:text-white/30" />
        </div>
        <ul className="max-h-[360px] overflow-y-auto p-2">
          {results.length === 0 && <li className="px-3 py-6 text-center text-sm text-white/40">No matching commands</li>}
          {results.map((c, i) => (
            <li key={c.id}>
              <button onMouseEnter={() => setSel(i)} onClick={() => run(c)}
                className={cx("flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm cursor-pointer", i === sel ? "bg-white/[.08] text-white" : "text-white/65")}>
                {c.label}
                <span className="flex items-center gap-2 text-[11px] text-white/35">{c.hint}{i === sel && <CornerDownLeft size={13} />}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
