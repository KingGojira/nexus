import type { ReactNode, ButtonHTMLAttributes } from "react";
import type { LucideIcon } from "lucide-react";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function GlassCard({
  children, className, title, icon: Icon, action, onClick, delay = 0,
}: {
  children: ReactNode; className?: string; title?: string; icon?: LucideIcon;
  action?: ReactNode; onClick?: () => void; delay?: number;
}) {
  return (
    <section
      onClick={onClick}
      style={{ animationDelay: `${delay}ms` }}
      className={cx("glass glass-hover animate-fade-up rounded-2xl p-5 flex flex-col min-w-0", onClick && "cursor-pointer", className)}
    >
      {(title || action) && (
        <header className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[13px] font-medium tracking-wide text-white/70 uppercase">
            {Icon && <Icon size={15} className="text-accent" />}
            {title}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

/** Every data surface declares where its data comes from. Never imply mock is live. */
export function SourceBadge({ live, label }: { live: boolean; label?: string }) {
  return (
    <span
      title={live ? "Real data from this machine" : "Sample data — no integration connected yet"}
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase",
        live ? "bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-400/30" : "bg-amber-500/10 text-amber-300 ring-1 ring-amber-400/25",
      )}
    >
      <span className={cx("h-1.5 w-1.5 rounded-full", live ? "bg-emerald-400 animate-pulse" : "bg-amber-400")} />
      {label ?? (live ? "Live" : "Mock")}
    </span>
  );
}

export function Button({
  variant = "ghost", className, ...p
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" }) {
  return (
    <button
      {...p}
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition active:scale-[.97] disabled:opacity-40 disabled:pointer-events-none cursor-pointer",
        variant === "primary" && "accent-gradient text-white shadow-lg glow-ring hover:brightness-110",
        variant === "ghost" && "bg-white/5 text-white/80 ring-1 ring-white/10 hover:bg-white/10 hover:text-white",
        variant === "danger" && "bg-rose-500/15 text-rose-200 ring-1 ring-rose-400/30 hover:bg-rose-500/25",
        className,
      )}
    />
  );
}

export function IconButton({ icon: Icon, label, active, className, ...p }:
  ButtonHTMLAttributes<HTMLButtonElement> & { icon: LucideIcon; label: string; active?: boolean }) {
  return (
    <button
      aria-label={label} title={label} {...p}
      className={cx(
        "grid h-9 w-9 place-items-center rounded-xl transition cursor-pointer active:scale-95",
        active ? "accent-gradient text-white glow-ring" : "bg-white/5 text-white/70 ring-1 ring-white/10 hover:bg-white/10 hover:text-white",
        className,
      )}
    >
      <Icon size={16} />
    </button>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={cx("relative h-6 w-11 rounded-full transition cursor-pointer", checked ? "accent-gradient" : "bg-white/10")}
    >
      <span className={cx("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", checked ? "left-[22px]" : "left-0.5")} />
    </button>
  );
}

export function Ring({ value, size = 72, stroke = 7, label }: { value: number; size?: number; stroke?: number; label?: ReactNode }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, v = Math.max(0, Math.min(100, value));
  const id = `g${size}${stroke}`;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={id}><stop offset="0" stopColor="rgb(var(--accent))" /><stop offset="1" stopColor="rgb(var(--accent-2))" /></linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgb(255 255 255 / .07)" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={`url(#${id})`} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)} style={{ transition: "stroke-dashoffset .8s cubic-bezier(.2,.8,.2,1)" }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-sm font-semibold tabular-nums">{label ?? `${Math.round(v)}%`}</div>
    </div>
  );
}

export function Sparkline({ data, height = 48, className }: { data: number[]; height?: number; className?: string }) {
  const w = 200, max = 100;
  const pts = data.map((d, i) => `${(i / Math.max(1, data.length - 1)) * w},${height - (d / max) * (height - 4) - 2}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none" className={cx("w-full", className)} style={{ height }}>
      <defs>
        <linearGradient id="spark-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="rgb(var(--accent))" stopOpacity=".35" /><stop offset="1" stopColor="rgb(var(--accent))" stopOpacity="0" />
        </linearGradient>
      </defs>
      {data.length > 1 && <polygon points={`0,${height} ${pts} ${w},${height}`} fill="url(#spark-fill)" />}
      <polyline points={pts} fill="none" stroke="rgb(var(--accent-2))" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

export function Bar({ value }: { value: number }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/7">
      <div className="h-full rounded-full accent-gradient transition-all duration-700" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 animate-fade-up">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-white/50">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}

export function TextInput(p: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...p}
      className={cx(
        "w-full rounded-xl bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 ring-1 ring-white/10 outline-none transition focus:ring-2 focus:ring-[rgb(var(--accent)/.6)]",
        p.className,
      )}
    />
  );
}
