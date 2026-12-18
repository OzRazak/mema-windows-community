#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::Manager;

// No arbitrary URL, file or shell command enters the bridge.
#[tauri::command]
async fn workspace(app: tauri::AppHandle) -> Result<(), String> {
    if let Some(w) = app.get_webview_window("workspace") {
        w.show()
            .and_then(|_| w.set_focus())
            .map_err(|e| e.to_string())?;
        return Ok(());
    }
    let url = "https://mema-app.auxodigital.africa"
        .parse()
        .map_err(|_| "Invalid workspace")?;
    tauri::WebviewWindowBuilder::new(&app, "workspace", tauri::WebviewUrl::External(url))
        .title("Mema · Online")
        .inner_size(1140., 760.)
        .on_navigation(|url| url.scheme() == "https")
        .build()
        .map(|_| ())
        .map_err(|e| e.to_string())
}

#[tauri::command]
fn browser() -> Result<(), String> {
    let root = std::env::var_os("SystemRoot").ok_or("Missing Windows folder")?;
    std::process::Command::new(std::path::PathBuf::from(root).join("explorer.exe"))
        .arg("https://mema-app.auxodigital.africa")
        .spawn()
        .map(|_| ())
        .map_err(|e| e.to_string())
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![workspace, browser])
        .run(tauri::generate_context!())
        .expect("Application startup failed");
}
