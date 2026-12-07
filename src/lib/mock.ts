/**
 * SAMPLE DATA. Everything in this file is placeholder content shown until a
 * real integration exists. UI surfaces using it must render <SourceBadge live={false} />.
 */
import { uid } from "./format";

export interface Task { id: string; title: string; done: boolean; due?: string; priority: "low" | "med" | "high" }
export interface CalEvent { id: string; title: string; start: string; end: string; color: "accent" | "blue" | "emerald" | "amber" }
export interface Project { id: string; name: string; description: string; progress: number; status: "active" | "paused" | "done"; tags: string[]; updated: string }
export interface Automation { id: string; name: string; trigger: string; action: string; enabled: boolean; lastRun?: string }
export interface Track { id: string; title: string; artist: string; album: string; duration: number; hue: number }

const today = () => new Date().toISOString().slice(0, 10);
const at = (h: number, m = 0) => { const d = new Date(); d.setHours(h, m, 0, 0); return d.toISOString(); };

export const seedTasks = (): Task[] => [
  { id: uid(), title: "Review NEXUS architecture notes", done: false, due: today(), priority: "high" },
  { id: uid(), title: "Wire Spotify / Apple Music integration", done: false, priority: "med" },
  { id: uid(), title: "Choose local LLM runtime", done: false, priority: "med" },
  { id: uid(), title: "Weekly backup check", done: true, priority: "low" },
];

export const seedEvents = (): CalEvent[] => [
  { id: uid(), title: "Deep work block", start: at(9), end: at(11), color: "accent" },
  { id: uid(), title: "Design sync", start: at(13), end: at(13, 30), color: "blue" },
  { id: uid(), title: "Gym", start: at(18), end: at(19), color: "emerald" },
];

export const seedProjects = (): Project[] => [
  { id: uid(), name: "NEXUS", description: "Personal AI operating environment.", progress: 18, status: "active", tags: ["tauri", "react"], updated: today() },
  { id: uid(), name: "Home Lab", description: "Self-hosted services and monitoring.", progress: 55, status: "active", tags: ["infra"], updated: today() },
  { id: uid(), name: "Portfolio v3", description: "Redesign personal site.", progress: 80, status: "paused", tags: ["design"], updated: today() },
];

export const seedAutomations = (): Automation[] => [
  { id: uid(), name: "Morning focus", trigger: "Weekdays 08:30", action: "Open Calendar + Notes, start focus playlist", enabled: true },
  { id: uid(), name: "End-of-day summary", trigger: "Daily 18:00", action: "Summarise completed tasks", enabled: false },
  { id: uid(), name: "Low battery guard", trigger: "Battery < 15%", action: "Notify and dim display", enabled: true },
];

export const sampleTracks: Track[] = [
  { id: "t1", title: "Neon Drift", artist: "Sample Artist", album: "Placeholder Vol. 1", duration: 214, hue: 265 },
  { id: "t2", title: "Signal Lost", artist: "Sample Artist", album: "Placeholder Vol. 1", duration: 187, hue: 205 },
  { id: "t3", title: "Quiet Orbit", artist: "Demo Ensemble", album: "Test Tones", duration: 243, hue: 300 },
  { id: "t4", title: "Afterglow", artist: "Demo Ensemble", album: "Test Tones", duration: 198, hue: 185 },
];

export const sampleWeather = { tempC: 14, condition: "Partly cloudy", high: 17, low: 9, location: "Sample City" };
