import { useEffect, useState } from "react";
import { Bell, Command, Search } from "lucide-react";
import { useSettings } from "../lib/settings";
import { clock } from "../lib/format";

export function TopBar({ onOpenPalette }: { onOpenPalette: () => void }) {
  const { settings } = useSettings();
  const [now, setNow] = useState(new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id); }, []);
  return (
    <header data-tauri-drag-region className="relative z-10 flex h-16 shrink-0 items-center gap-4 px-5 md:px-8">
      <button onClick={onOpenPalette}
        className="flex h-10 w-full max-w-md items-center gap-3 rounded-xl bg-white/[.04] px-3.5 text-sm text-white/40 ring-1 ring-white/[.07] transition hover:bg-white/[.07] hover:text-white/70 cursor-pointer">
        <Search size={16} />
        <span className="flex-1 text-left">Search or run a command…</span>
        <kbd className="flex items-center gap-0.5 rounded-md bg-white/5 px-1.5 py-0.5 text-[11px] ring-1 ring-white/10"><Command size={11} />K</kbd>
      </button>
      <div className="ml-auto flex items-center gap-4">
        <div className="hidden text-right sm:block" data-tauri-drag-region>
          <div className="text-sm font-semibold tabular-nums">{clock(now, settings.use24h)}</div>
          <div className="text-[11px] text-white/40">{now.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })}</div>
        </div>
        <button aria-label="Notifications (none yet)" title="Notifications — not connected yet" className="grid h-10 w-10 place-items-center rounded-xl bg-white/[.04] text-white/50 ring-1 ring-white/[.07] hover:text-white cursor-pointer">
          <Bell size={17} />
        </button>
        <div className="grid h-10 w-10 place-items-center rounded-xl accent-gradient text-sm font-bold" title={settings.userName}>
          {settings.userName.slice(0, 1).toUpperCase()}
        </div>
      </div>
    </header>
  );
}
