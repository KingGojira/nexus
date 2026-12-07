# macOS-specific issues

Status key: **Fixed (unverified)** means fixed from a code review and checked on Linux, but
not yet confirmed on a Mac. **Open** means it still needs checking or work.

| # | Issue | Status |
| --- | --- | --- |
| 1 | **Unsupported on macOS 12.** Tailwind v4 output needs WebKit 16.4+ (`color-mix()` appears 106 times in the built CSS). Monterey's built-in WebKit 15 would render the UI unstyled or broken. | Fixed (unverified): minimum macOS raised to 13.0, Vite target raised to `safari16`. |
| 2 | **Traffic lights overlap the logo.** `titleBarStyle: "Overlay"` draws the window buttons over the top-left 28px, exactly where the logo sits. | Fixed (unverified): a 28px drag strip is added above the sidebar header in the native Mac window only. |
| 3 | **Wrong disk figure.** On macOS `/` is the read-only sealed system snapshot. User data is on `/System/Volumes/Data`. | Fixed (unverified): the Data volume is now preferred. |
| 4 | **First CPU reading was 0%.** sysinfo needs two samples a minimum interval apart. | Fixed (unverified): the sampler is primed at startup (≈200 ms). |
| 5 | **Dev hot reload could be blocked.** The CSP has no allowance for Vite's `ws://localhost:1420`. | Fixed (unverified): a dev-only `devCsp` was added. The production CSP is unchanged. |
| 6 | "System Settings" is called "System Preferences" before macOS 13. | Resolved by #1: macOS 13 is now the minimum. |
| 7 | `transparent: true` with an opaque page background: no visible benefit, and it can affect the window shadow on some versions. | Open: check the window checklist items. Real frosted glass needs a vibrancy effect, which is a later milestone. |
| 8 | Optional apps (VS Code, Spotify, Slack) may not be installed. | Handled: Rust returns a readable error. Open: confirm the message on a real Mac. |
