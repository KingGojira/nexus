import { ListMusic, Music2 } from "lucide-react";
import { GlassCard, PageHeader, SourceBadge, cx } from "../../components/ui";
import { Artwork, Equalizer, NowPlaying } from "./NowPlaying";
import { controls, mmss, player, tracks } from "./player";

export default function Music() {
  const s = player.use();
  return (
    <>
      <PageHeader title="Music" subtitle="Playback controls. Not yet connected to Music.app or Spotify — this is a simulated player.">
        <SourceBadge live={false} label="Mock player" />
      </PageHeader>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,420px)_1fr]">
        <GlassCard title="Now playing" icon={Music2}><NowPlaying size="lg" /></GlassCard>
        <GlassCard title="Queue" icon={ListMusic} delay={80}>
          <ul className="space-y-1">
            {tracks.map((t, i) => {
              const on = i === s.index;
              return (
                <li key={t.id}>
                  <button onClick={() => controls.play(i)}
                    className={cx("flex w-full items-center gap-4 rounded-xl px-3 py-2.5 text-left transition cursor-pointer", on ? "bg-white/[.07]" : "hover:bg-white/[.04]")}>
                    <span className="w-5 text-center text-xs text-white/35">{on && s.playing ? <Equalizer active /> : i + 1}</span>
                    <Artwork hue={t.hue} size={40} />
                    <div className="min-w-0 flex-1">
                      <div className={cx("truncate text-sm font-medium", on && "text-accent")}>{t.title}</div>
                      <div className="truncate text-xs text-white/45">{t.artist}</div>
                    </div>
                    <span className="hidden text-xs text-white/40 sm:block">{t.album}</span>
                    <span className="w-10 text-right text-xs tabular-nums text-white/40">{mmss(t.duration)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </GlassCard>
      </div>
    </>
  );
}
