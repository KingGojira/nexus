# NEXUS — macOS Validation (Milestone 1.5)

Run `./scripts/validate-macos.sh` first. It checks prerequisites, runs the automated
steps and saves `validation-report.txt`, then launches `npm run tauri dev`.
Tick each item below **only after you have seen it work**.

| Field | Value |
| --- | --- |
| Date | |
| macOS version / chip | |
| Automated result (from report) | |

## Manual checks

### Launch and window
- [ ] App window opens without errors in the terminal
- [ ] Traffic-light buttons (close/min/zoom) sit **above** the NEXUS logo, not on top of it
- [ ] Window can be dragged by the top bar and by the logo area
- [ ] Window has rounded corners and a shadow. No white flash or white edges on launch or resize
- [ ] Cmd+Q quits, Cmd+C / Cmd+V work in text fields (default macOS menu)

### Navigation and command palette
- [ ] All 9 sidebar items open their section
- [ ] Cmd+1 … Cmd+9 switch sections
- [ ] Cmd+K opens the palette; typing "proj" + Enter opens Projects; Esc closes it
- [ ] Narrowing the window collapses the sidebar to icons

### System metrics (must be real Mac data)
- [ ] Badge says **LIVE** (green); sidebar footer says "Native runtime"
- [ ] Processor shows your chip (e.g. "Apple M2"); Host and OS match *About This Mac*
- [ ] First CPU reading isn't stuck at 0%. CPU rises while something heavy runs
- [ ] Memory total matches *About This Mac*
- [ ] Disk total and free roughly match *System Settings → General → Storage*

### Launcher
- [ ] Clicking Safari shows the confirmation dialog; Cancel shows "Cancelled." and opens nothing
- [ ] Approving opens Safari
- [ ] System Settings opens
- [ ] An app that isn't installed (e.g. Spotify) shows a clear error, not a crash
- [ ] Assistant: "open notes" asks for approval even with *Confirm system actions* turned off in Settings

### Persistence (quit with Cmd+Q, then relaunch with `npm run tauri dev`)
- [ ] Settings: change accent, name, 24h clock → they survive a restart
- [ ] Tasks: add one → it's still there after a restart
- [ ] Projects: add one, change progress → both still there after a restart
- [ ] Reopens on the last section you used

## Known limitation
Data saved in the dev build (`http://localhost:1420`) and data saved in the bundled `.app`
(`tauri://localhost`) are stored separately. That is normal WebView behaviour, not a bug.
