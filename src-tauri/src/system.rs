//! Read-only system metrics. No side effects.
use serde::Serialize;
use std::sync::Mutex;
use sysinfo::{Disks, System};

pub struct SystemState(pub Mutex<System>);

pub fn new_sampler() -> System {
    // sysinfo needs two samples spaced by MINIMUM_CPU_UPDATE_INTERVAL, otherwise
    // the first reading is 0%.
    let mut s = System::new();
    s.refresh_cpu_usage();
    std::thread::sleep(sysinfo::MINIMUM_CPU_UPDATE_INTERVAL);
    s.refresh_cpu_usage();
    s
}

#[derive(Serialize)]
pub struct SystemStats {
    cpu_percent: f32,
    cpu_count: usize,
    cpu_brand: String,
    mem_used: u64,
    mem_total: u64,
    disk_used: u64,
    disk_total: u64,
    uptime_secs: u64,
    os_name: String,
    host_name: String,
    process_count: usize,
}

#[tauri::command]
pub fn system_stats(state: tauri::State<SystemState>) -> Result<SystemStats, String> {
    let mut sys = state.0.lock().map_err(|_| "stats lock poisoned")?;
    sys.refresh_cpu_usage();
    sys.refresh_memory();
    sys.refresh_processes(sysinfo::ProcessesToUpdate::All, false);

    // On macOS "/" is the read-only sealed system snapshot; user data lives on
    // /System/Volumes/Data (same APFS container). Prefer it, then "/", then largest.
    let disks = Disks::new_with_refreshed_list();
    let at = |p: &str| disks.iter().find(|d| d.mount_point() == std::path::Path::new(p));
    let root = at("/System/Volumes/Data")
        .or_else(|| at("/"))
        .or_else(|| disks.iter().max_by_key(|d| d.total_space()));
    let (disk_total, disk_used) = root
        .map(|d| (d.total_space(), d.total_space().saturating_sub(d.available_space())))
        .unwrap_or((0, 0));

    Ok(SystemStats {
        cpu_percent: sys.global_cpu_usage(),
        cpu_count: sys.cpus().len(),
        cpu_brand: sys.cpus().first().map(|c| c.brand().trim().to_string()).unwrap_or_default(),
        mem_used: sys.used_memory(),
        mem_total: sys.total_memory(),
        disk_used,
        disk_total,
        uptime_secs: System::uptime(),
        os_name: System::long_os_version().unwrap_or_else(|| "Unknown OS".into()),
        host_name: System::host_name().unwrap_or_else(|| "unknown".into()),
        process_count: sys.processes().len(),
    })
}
