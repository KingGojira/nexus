//! Allow-listed application launching.
//!
//! Security model:
//! - The frontend (and the AI) can only pass an *id*. Ids map to fixed,
//!   compile-time application names. Unknown ids are rejected.
//! - We exec `/usr/bin/open -a <Name>` directly (no shell), so no argument
//!   from the UI is ever interpreted as a command.

use serde::Serialize;

/// (id, macOS application name). Add entries here to extend the launcher.
pub const ALLOWLIST: &[(&str, &str)] = &[
    ("safari", "Safari"),
    ("finder", "Finder"),
    ("terminal", "Terminal"),
    ("mail", "Mail"),
    ("calendar", "Calendar"),
    ("notes", "Notes"),
    ("music", "Music"),
    ("messages", "Messages"),
    ("settings", "System Settings"),
    ("vscode", "Visual Studio Code"),
    ("spotify", "Spotify"),
    ("slack", "Slack"),
];

#[derive(Serialize)]
pub struct AllowedApp {
    id: &'static str,
    name: &'static str,
}

pub fn resolve(id: &str) -> Option<&'static str> {
    ALLOWLIST.iter().find(|(k, _)| *k == id).map(|(_, name)| *name)
}

#[tauri::command]
pub fn allowed_apps() -> Vec<AllowedApp> {
    ALLOWLIST.iter().map(|(id, name)| AllowedApp { id, name }).collect()
}

#[tauri::command]
pub fn launch_app(id: String) -> Result<(), String> {
    let name = resolve(&id).ok_or_else(|| format!("'{id}' is not on the launch allowlist"))?;

    #[cfg(target_os = "macos")]
    {
        let status = std::process::Command::new("/usr/bin/open")
            .args(["-a", name])
            .status()
            .map_err(|e| format!("failed to launch {name}: {e}"))?;
        if status.success() { Ok(()) } else { Err(format!("{name} is not installed or could not be opened")) }
    }
    #[cfg(not(target_os = "macos"))]
    {
        Err(format!("Launching {name} is only supported on macOS"))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn resolves_known_ids_only() {
        assert_eq!(resolve("safari"), Some("Safari"));
        assert_eq!(resolve("Safari"), None);
        assert_eq!(resolve("safari; rm -rf /"), None);
        assert_eq!(resolve("../../bin/sh"), None);
        assert_eq!(resolve(""), None);
    }

    #[test]
    fn ids_are_unique() {
        let mut ids: Vec<_> = ALLOWLIST.iter().map(|(i, _)| *i).collect();
        ids.sort();
        ids.dedup();
        assert_eq!(ids.len(), ALLOWLIST.len());
    }
}
