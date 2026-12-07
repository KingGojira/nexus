import type { AllowedApp } from "../../lib/native";
import { appIcon } from "./appIcons";
import { cx } from "../../components/ui";

export function AppTile({ app, onLaunch, small }: { app: AllowedApp; onLaunch: () => void; small?: boolean }) {
  const { icon: Icon, hue } = appIcon(app.id);
  return (
    <button onClick={onLaunch} title={`Launch ${app.name}`}
      className="group flex flex-col items-center gap-2 rounded-2xl p-2 transition hover:bg-white/[.05] active:scale-95 cursor-pointer">
      <div className={cx("grid place-items-center rounded-2xl ring-1 ring-white/10 transition group-hover:-translate-y-0.5", small ? "h-11 w-11" : "h-16 w-16")}
        style={{ background: `linear-gradient(145deg, hsl(${hue} 80% 55% / .35), hsl(${hue} 80% 30% / .15))`, boxShadow: `0 8px 24px -10px hsl(${hue} 90% 55% / .6)` }}>
        <Icon size={small ? 18 : 26} style={{ color: `hsl(${hue} 90% 78%)` }} />
      </div>
      <span className={cx("max-w-full truncate text-white/70 group-hover:text-white", small ? "text-[11px]" : "text-xs")}>{app.name}</span>
    </button>
  );
}
