import type { AllowedApp } from "./native";
/**
 * UI mirror of the Rust allowlist (src-tauri/src/apps.rs). Rust is the source
 * of truth: in Tauri we fetch the list from native; this is only the preview fallback.
 */
export const FALLBACK_APPS: AllowedApp[] = [
  { id: "safari", name: "Safari" }, { id: "finder", name: "Finder" }, { id: "terminal", name: "Terminal" },
  { id: "mail", name: "Mail" }, { id: "calendar", name: "Calendar" }, { id: "notes", name: "Notes" },
  { id: "music", name: "Music" }, { id: "messages", name: "Messages" }, { id: "settings", name: "System Settings" },
  { id: "vscode", name: "Visual Studio Code" }, { id: "spotify", name: "Spotify" }, { id: "slack", name: "Slack" },
];
