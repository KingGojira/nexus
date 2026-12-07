# NEXUS — Personal AI Command Center

A native macOS desktop command center built with **Tauri 2 · React 19 · TypeScript · Vite · Tailwind v4 · Lucide · Rust**.

> Milestone 1: working interface, navigation, interactive widgets, offline assistant, quick‑launch, persistent settings.

## Run it on your Mac

Prerequisites (one‑time):

```bash
xcode-select --install
```

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

Node.js 20+ (e.g. `brew install node`). **macOS 13 Ventura or later** is required (the UI uses WebKit 16.4+ CSS features).

Or run the guided check, which verifies and installs prerequisites, builds, tests and launches:

```bash
./scripts/validate-macos.sh
```

Then work through [docs/MACOS_VALIDATION.md](docs/MACOS_VALIDATION.md). Known Mac issues are tracked in [docs/MACOS_ISSUES.md](docs/MACOS_ISSUES.md).

Then, from this folder:

```bash
npm install
```

```bash
npm run tauri dev
```

The first run compiles the Rust side (a few minutes); after that it starts in seconds with hot reload.

Build a distributable `.app` / `.dmg` (output in `src-tauri/target/release/bundle/`):

```bash
npm run tauri build
```

UI‑only preview in a browser (no native features; system stats are simulated and labelled as such):

```bash
npm run dev
```

Tests:

```bash
npm test && (cd src-tauri && cargo test)
```

## Validation status

| Platform | Status |
| --- | --- |
| Linux (CI container) | Type-check, 5 frontend tests, 2 Rust tests, production build, browser end-to-end test and a native Tauri launch all pass |
| macOS | **Not yet validated on real hardware.** Run the script and checklist above |

Data saved in dev mode and in the bundled `.app` is stored separately (different WebView origins).

## Keyboard

| Shortcut | Action |
| --- | --- |
| ⌘K | Command palette |
| ⌘1 – ⌘9 | Jump to section |
| Enter / Shift+Enter | Send / newline in assistant |

## Architecture

```
src/
  App.tsx                 shell: sidebar, top bar, palette, routing, error boundary
  modules/registry.ts     ONE list of sections → sidebar, routing, palette, assistant
  modules/<name>/         each section is self-contained (home, assistant, system, music,
                          calendar, projects, launcher, automations, settings)
  components/             reusable UI (GlassCard, SourceBadge, Ring, Sparkline, Toggle,
                          ConfirmProvider permission dialog, CommandPalette…)
  lib/native.ts           the ONLY bridge to Rust (typed commands; null outside Tauri)
  lib/assistant.ts        AssistantProvider interface + offline command engine
  lib/settings.tsx        persisted settings context (theme/accent/glow/motion/clock…)
  lib/store.ts, data.ts   tiny persisted stores shared across modules (tasks, events…)
  lib/mock.ts             ALL sample data lives here, nowhere else
src-tauri/src/
  system.rs               read-only CPU / memory / disk / uptime via `sysinfo`
  apps.rs                 app launch ALLOWLIST (id → app name), `open -a` without a shell
```

**Adding a section:** create `src/modules/foo/Foo.tsx`, add one entry to `MODULES` in `registry.ts`.

**Adding a native capability:** write a `#[tauri::command]` in `src-tauri/src/`, register it in `lib.rs`, add a typed wrapper in `src/lib/native.ts`.

## Honesty about data

Every data surface carries a badge:

| Badge | Meaning |
| --- | --- |
| **LIVE** (green) | Real data from this Mac (System stats in the desktop app) |
| **SIMULATED / MOCK** (amber) | Sample data — weather, music player, browser‑preview stats |
| **LOCAL · NOT SYNCED** | Your own data, stored on this device only (tasks, events, projects) |
| **NO AI MODEL** | Assistant is the offline command engine, not an LLM |

## Safety model

- No shell, fs or process plugins are enabled (`src-tauri/capabilities/default.json`).
- Apps launch **by id only**; Rust maps ids to a fixed allowlist and rejects anything else (unit‑tested). No user or AI text reaches a command line.
- The assistant can only *propose* typed actions (`navigate`, `add_task`, `launch_app`). App launches it requests **always** require your approval; clicks require approval unless you disable it in Settings.
- Destructive actions (delete project, reset data) ask for confirmation.
- No API keys in code. Future provider keys belong in the macOS Keychain.

## Status per section

| Section | State |
| --- | --- |
| Home | Live dashboard of all modules |
| Assistant | Chat UI + offline commands (`help`, `open <section/app>`, `add task …`). Plug a model in via `AssistantProvider`. |
| System | **Live** CPU / RAM / disk / uptime in the desktop app |
| Music | Simulated player (no audio, not linked to Music.app/Spotify yet) |
| Calendar & Tasks | Fully working, local storage, not synced with Apple Calendar yet |
| Projects | Fully working, local storage |
| Launcher | **Real** allow‑listed app launching on macOS |
| Automations | Define / toggle / dry‑run; execution engine not built yet |
| Settings | Persistent (name, accent, glow, motion, compact sidebar, clock, units, confirmations) |

## Suggested next milestones

1. Local LLM provider (e.g. Ollama) behind `AssistantProvider`, with a tool schema mirroring `AssistantAction`.
2. Native Music control (Apple Music / Spotify via allow‑listed AppleScript commands).
3. EventKit bridge for Calendar & Reminders.
4. Automation engine running typed, allow‑listed actions on schedules.
5. Global hotkey + menu‑bar mode.
