mod apps;
mod system;

use std::sync::Mutex;

pub fn run() {
    tauri::Builder::default()
        .manage(system::SystemState(Mutex::new(system::new_sampler())))
        .invoke_handler(tauri::generate_handler![
            system::system_stats,
            apps::allowed_apps,
            apps::launch_app,
        ])
        .run(tauri::generate_context!())
        .expect("error while running NEXUS");
}
