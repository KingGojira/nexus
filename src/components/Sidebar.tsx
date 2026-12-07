import { ChevronsLeft, ChevronsRight } from "lucide-react";
import { MODULES, type ModuleId } from "../modules/registry";
import { useSettings } from "../lib/settings";
import { cx } from "./ui";
import { isMacNative, isTauri } from "../lib/native";

const GROUPS = [["core", "Command"], ["tools", "Workspace"], ["system", "System"]] as const;

export function Sidebar({ active, onSelect }: { active: ModuleId; onSelect: (id: ModuleId) => void }) {
  const { settings, update } = useSettings();
  const compact = settings.compactSidebar;
  return (
    <aside className={cx("relative z-10 flex shrink-0 flex-col border-r border-white/5 bg-black/30 backdrop-blur-xl transition-all duration-300",
      compact ? "w-[76px]" : "w-[76px] lg:w-[240px]")}>
      {isMacNative && <div data-tauri-drag-region className="h-7 shrink-0" aria-hidden />}
      <div data-tauri-drag-region className="flex h-16 items-center gap-3 px-5 pt-2">
        <div className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl accent-gradient glow-ring">
          <div className="h-3.5 w-3.5 rounded-full border-2 border-white" />
        </div>
        {!compact && (
          <div className="hidden lg:block">
            <div className="text-[15px] font-bold tracking-[.25em]">NEXUS</div>
            <div className="text-[10px] tracking-widest text-white/40 uppercase">Command Center</div>
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Main">
        {GROUPS.map(([g, label]) => (
          <div key={g} className="mb-5">
            {!compact && <div className="mb-2 hidden px-3 text-[10px] font-semibold tracking-[.2em] text-white/30 uppercase lg:block">{label}</div>}
            {MODULES.filter((m) => m.group === g).map((m) => {
              const on = m.id === active, Icon = m.icon;
              return (
                <button key={m.id} onClick={() => onSelect(m.id)} aria-current={on ? "page" : undefined} title={m.label}
                  className={cx("group relative mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition cursor-pointer",
                    on ? "bg-white/[.07] text-white" : "text-white/55 hover:bg-white/[.04] hover:text-white")}>
                  {on && <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r accent-gradient glow-ring" />}
                  <Icon size={18} className={cx("shrink-0 transition", on ? "text-accent" : "group-hover:text-white")} />
                  {!compact && <span className="hidden truncate lg:inline">{m.label}</span>}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="border-t border-white/5 p-3">
        {!compact && (
          <div className="mb-2 hidden items-center gap-2 rounded-xl bg-white/[.03] px-3 py-2 text-[11px] text-white/45 lg:flex">
            <span className={cx("h-1.5 w-1.5 rounded-full", isTauri ? "bg-emerald-400" : "bg-amber-400")} />
            {isTauri ? "Native runtime" : "Browser preview"}
          </div>
        )}
        <button onClick={() => update({ compactSidebar: !compact })} title={compact ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden w-full items-center justify-center rounded-xl py-2 text-white/40 transition hover:bg-white/5 hover:text-white lg:flex cursor-pointer">
          {compact ? <ChevronsRight size={16} /> : <ChevronsLeft size={16} />}
        </button>
      </div>
    </aside>
  );
}
