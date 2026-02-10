// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

/// 切换窗口全屏状态；返回当前是否全屏
#[tauri::command]
async fn toggle_fullscreen(window: tauri::Window) -> Result<bool, String> {
    let fullscreen = window.is_fullscreen().map_err(|e| e.to_string())?;
    window
        .set_fullscreen(!fullscreen)
        .map_err(|e| e.to_string())?;
    Ok(!fullscreen)
}

/// 获取当前是否全屏
#[tauri::command]
async fn is_fullscreen(window: tauri::Window) -> Result<bool, String> {
    window.is_fullscreen().map_err(|e| e.to_string())
}

// 系统音量缓存（0.0–1.0），与前端同步；真实系统音量需接 Windows IAudioEndpointVolume 等 API
use std::sync::atomic::{AtomicU64, Ordering};

fn volume_to_bits(v: f64) -> u64 {
    (v.clamp(0.0, 1.0) * 1000.0) as u64
}
fn bits_to_volume(b: u64) -> f64 {
    (b as f64) / 1000.0
}

static SYSTEM_VOLUME: AtomicU64 = AtomicU64::new(700); // 0.7

/// 获取系统音量 0.0–1.0（当前为内存缓存；可后续接 Windows 系统音量 API）
#[tauri::command]
fn get_system_volume() -> f64 {
    bits_to_volume(SYSTEM_VOLUME.load(Ordering::Relaxed))
}

/// 设置系统音量 0.0–1.0（写入缓存并可与系统音量 API 同步）
#[tauri::command]
fn set_system_volume(value: f64) -> Result<(), String> {
    let v = value.clamp(0.0, 1.0);
    SYSTEM_VOLUME.store(volume_to_bits(v), Ordering::Relaxed);
    // TODO: 调用 Windows IAudioEndpointVolume 等设置真实系统音量
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            greet,
            toggle_fullscreen,
            is_fullscreen,
            get_system_volume,
            set_system_volume,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
