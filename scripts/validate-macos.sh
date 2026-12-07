#!/usr/bin/env bash
# NEXUS — macOS validation (Milestone 1.5)
# Checks prerequisites, offers to install missing ones, runs builds and tests,
# then launches `npm run tauri dev` for the manual checklist (docs/MACOS_VALIDATION.md).
# Output is also saved to validation-report.txt.
set -uo pipefail
cd "$(dirname "$0")/.."
exec > >(tee validation-report.txt) 2>&1

pass() { printf "  \033[32mPASS\033[0m %s\n" "$1"; }
fail() { printf "  \033[31mFAIL\033[0m %s\n" "$1"; FAILED=1; }
ask()  { read -r -p "  $1 [y/N] " a </dev/tty; [[ "$a" =~ ^[Yy]$ ]]; }
FAILED=0

echo "== NEXUS macOS validation — $(date)"
[[ "$(uname)" == "Darwin" ]] || { echo "This script must run on macOS."; exit 1; }
echo "macOS $(sw_vers -productVersion) · $(uname -m)"

echo; echo "== 1. Prerequisites"
MAJOR=$(sw_vers -productVersion | cut -d. -f1)
(( MAJOR >= 13 )) && pass "macOS >= 13 (required for the WebKit features the UI uses)" || fail "macOS 13+ required (found $(sw_vers -productVersion))"

if xcode-select -p >/dev/null 2>&1; then pass "Xcode Command Line Tools: $(xcode-select -p)"
else fail "Xcode Command Line Tools missing"
  ask "Install them now (opens a system dialog)?" && xcode-select --install && echo "  Re-run this script after the installer finishes." && exit 1
fi

if command -v node >/dev/null; then
  NV=$(node -v); [[ "${NV#v}" =~ ^(2[0-9]|[3-9][0-9])\. ]] && pass "Node $NV" || fail "Node 20+ required (found $NV)"
else fail "Node.js missing"
  if command -v brew >/dev/null && ask "Install Node with Homebrew?"; then brew install node && pass "Node $(node -v)"; else echo "  Install from https://nodejs.org then re-run."; exit 1; fi
fi
command -v npm >/dev/null && pass "npm $(npm -v)" || fail "npm missing"

[[ -f "$HOME/.cargo/env" ]] && source "$HOME/.cargo/env"
if command -v cargo >/dev/null; then pass "Rust $(rustc --version | cut -d' ' -f2), cargo $(cargo --version | cut -d' ' -f2)"
else fail "Rust missing"
  if ask "Install Rust via rustup (official installer)?"; then
    curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y && source "$HOME/.cargo/env" && pass "Rust $(rustc --version)"
  else exit 1; fi
fi
(( FAILED )) && { echo; echo "Fix the failures above, then re-run."; exit 1; }

echo; echo "== 2. Install dependencies"
npm ci && pass "npm ci" || { fail "npm ci"; exit 1; }

echo; echo "== 3. Frontend"
npx tsc -b && pass "TypeScript type-check" || fail "TypeScript type-check"
npm test && pass "Frontend unit tests" || fail "Frontend unit tests"
npm run build && pass "Frontend production build" || fail "Frontend production build"

echo; echo "== 4. Rust"
(cd src-tauri && cargo test) && pass "Rust tests" || fail "Rust tests"
(cd src-tauri && cargo build) && pass "Rust debug build (macOS target)" || fail "Rust debug build"

echo; echo "== Automated result: $([[ $FAILED == 0 ]] && echo ALL PASSED || echo FAILURES — see above)"
(( FAILED )) && exit 1

echo; echo "== 5. Launching NEXUS (npm run tauri dev)"
echo "Work through docs/MACOS_VALIDATION.md, then quit the app (Cmd+Q)."
npm run tauri dev
