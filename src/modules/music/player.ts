import { createStore } from "../../lib/store";
import { sampleTracks } from "../../lib/mock";

/**
 * MOCK player: simulates transport state against sample tracks. No audio and
 * no connection to Music.app/Spotify yet — UI must label it as mock.
 * Future: replace with a native Rust command (MediaRemote / AppleScript allowlist).
 */
export interface PlayerState { index: number; playing: boolean; position: number; volume: number; shuffle: boolean; repeat: boolean; liked: string[] }
export const player = createStore<PlayerState>("player", { index: 0, playing: false, position: 0, volume: 70, shuffle: false, repeat: false, liked: [] });
export const tracks = sampleTracks;

export const controls = {
  toggle: () => player.set((s) => ({ ...s, playing: !s.playing })),
  next: () => player.set((s) => ({ ...s, position: 0, index: s.shuffle ? Math.floor(Math.random() * tracks.length) : (s.index + 1) % tracks.length })),
  prev: () => player.set((s) => (s.position > 3 ? { ...s, position: 0 } : { ...s, position: 0, index: (s.index - 1 + tracks.length) % tracks.length })),
  seek: (position: number) => player.set((s) => ({ ...s, position })),
  play: (index: number) => player.set((s) => ({ ...s, index, position: 0, playing: true })),
  volume: (volume: number) => player.set((s) => ({ ...s, volume })),
  shuffle: () => player.set((s) => ({ ...s, shuffle: !s.shuffle })),
  repeat: () => player.set((s) => ({ ...s, repeat: !s.repeat })),
  like: (id: string) => player.set((s) => ({ ...s, liked: s.liked.includes(id) ? s.liked.filter((x) => x !== id) : [...s.liked, id] })),
};

// Simulated clock (single global ticker).
player.set((s) => ({ ...s, playing: false }));
setInterval(() => {
  const s = player.get();
  if (!s.playing) return;
  if (s.position + 1 >= tracks[s.index].duration) s.repeat ? controls.seek(0) : controls.next();
  else player.set({ ...s, position: s.position + 1 });
}, 1000);

export const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
