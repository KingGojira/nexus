import { Heart, Pause, Play, Repeat, Shuffle, SkipBack, SkipForward, Volume2 } from "lucide-react";
import { controls, mmss, player, tracks } from "./player";
import { IconButton, cx } from "../../components/ui";

export function Artwork({ hue, size = 64, spinning }: { hue: number; size?: number; spinning?: boolean }) {
  return (
    <div className="relative shrink-0 overflow-hidden rounded-2xl" style={{ width: size, height: size,
      background: `conic-gradient(from 0deg, hsl(${hue} 90% 60%), hsl(${hue + 60} 90% 55%), hsl(${hue - 40} 80% 40%), hsl(${hue} 90% 60%))` }}>
      <div className={cx("absolute inset-0 opacity-60 mix-blend-overlay", spinning && "animate-spin-slow")}
        style={{ background: "radial-gradient(circle at 30% 30%, white, transparent 50%)" }} />
    </div>
  );
}

export function Equalizer({ active }: { active: boolean }) {
  return (
    <div className="flex h-4 items-end gap-[3px]" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="w-[3px] rounded-full accent-gradient"
          style={{ height: active ? undefined : "25%", animation: active ? `eq ${0.8 + i * 0.15}s ease-in-out ${i * 0.1}s infinite` : "none" }} />
      ))}
    </div>
  );
}

export function NowPlaying({ size = "md" }: { size?: "md" | "lg" }) {
  const s = player.use();
  const t = tracks[s.index];
  const lg = size === "lg";
  return (
    <div className={cx("flex", lg ? "flex-col items-center gap-6 text-center" : "flex-col gap-4")}>
      <div className={cx("flex items-center gap-4", lg && "flex-col")}>
        <Artwork hue={t.hue} size={lg ? 220 : 64} spinning={s.playing} />
        <div className="min-w-0">
          <div className={cx("truncate font-semibold", lg ? "text-2xl" : "")}>{t.title}</div>
          <div className="truncate text-sm text-white/50">{t.artist} · {t.album}</div>
        </div>
        {!lg && <div className="ml-auto"><Equalizer active={s.playing} /></div>}
      </div>
      <div className="w-full">
        <input type="range" min={0} max={t.duration} value={s.position} aria-label="Seek"
          onChange={(e) => controls.seek(Number(e.target.value))} className="w-full accent-[rgb(var(--accent))] cursor-pointer" />
        <div className="flex justify-between text-[11px] tabular-nums text-white/40"><span>{mmss(s.position)}</span><span>{mmss(t.duration)}</span></div>
      </div>
      <div className="flex items-center justify-center gap-2">
        {lg && <IconButton icon={Shuffle} label="Shuffle" active={s.shuffle} onClick={controls.shuffle} />}
        <IconButton icon={SkipBack} label="Previous" onClick={controls.prev} />
        <button onClick={controls.toggle} aria-label={s.playing ? "Pause" : "Play"}
          className="grid h-12 w-12 place-items-center rounded-full accent-gradient text-white glow-ring transition hover:scale-105 active:scale-95 cursor-pointer">
          {s.playing ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-0.5" />}
        </button>
        <IconButton icon={SkipForward} label="Next" onClick={controls.next} />
        {lg && <IconButton icon={Repeat} label="Repeat" active={s.repeat} onClick={controls.repeat} />}
      </div>
      {lg && (
        <div className="flex w-full max-w-xs items-center gap-3">
          <button aria-label="Like" onClick={() => controls.like(t.id)} className="cursor-pointer">
            <Heart size={18} className={s.liked.includes(t.id) ? "fill-rose-400 text-rose-400" : "text-white/50"} />
          </button>
          <Volume2 size={16} className="text-white/50" />
          <input type="range" min={0} max={100} value={s.volume} aria-label="Volume" onChange={(e) => controls.volume(Number(e.target.value))}
            className="flex-1 accent-[rgb(var(--accent))] cursor-pointer" />
          <span className="w-8 text-right text-xs tabular-nums text-white/50">{s.volume}</span>
        </div>
      )}
    </div>
  );
}
