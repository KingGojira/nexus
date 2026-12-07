import { useCallback, useEffect, useState } from "react";
import { MODULES, isModuleId, type ModuleId } from "./modules/registry";
import { NavContext } from "./lib/nav";
import { ConfirmProvider } from "./components/confirm";
import { Sidebar } from "./components/Sidebar";
import { TopBar } from "./components/TopBar";
import { CommandPalette } from "./components/CommandPalette";
import { loadRaw, save } from "./lib/storage";
import { ModuleBoundary } from "./components/ModuleBoundary";

export default function App() {
  const [active, setActive] = useState<ModuleId>(() => {
    const fromHash = location.hash.slice(1), last = loadRaw<string>("lastSection", "home");
    return isModuleId(fromHash) ? fromHash : isModuleId(last) ? last : "home";
  });
  const [paletteOpen, setPaletteOpen] = useState(false);

  const navigate = useCallback((id: ModuleId) => setActive(id), []);
  useEffect(() => { save("lastSection", active); history.replaceState(null, "", `#${active}`); }, [active]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k") { e.preventDefault(); setPaletteOpen((o) => !o); }
      if (mod && /^[1-9]$/.test(e.key)) { e.preventDefault(); navigate(MODULES[Number(e.key) - 1].id); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate]);

  const Active = MODULES.find((m) => m.id === active)!.component;

  return (
    <NavContext.Provider value={navigate}>
      <ConfirmProvider>
        <div className="app-bg relative flex h-full">
          <div className="grid-overlay pointer-events-none absolute inset-0" />
          <Sidebar active={active} onSelect={navigate} />
          <div className="relative flex min-w-0 flex-1 flex-col">
            <TopBar onOpenPalette={() => setPaletteOpen(true)} />
            <main className="flex-1 overflow-y-auto px-5 pb-8 pt-2 md:px-8">
              <div key={active} className="mx-auto max-w-[1400px]"><ModuleBoundary name={active}><Active /></ModuleBoundary></div>
            </main>
          </div>
          {paletteOpen && <CommandPalette onClose={() => setPaletteOpen(false)} />}
        </div>
      </ConfirmProvider>
    </NavContext.Provider>
  );
}
