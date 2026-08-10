mod mobile_sync;

use serde_json::Value;
use std::fs;
use std::path::PathBuf;
use std::sync::Mutex;
use tauri::{AppHandle, Emitter, Manager, State};
use tokio::sync::mpsc;

#[derive(Clone)]
struct SyncInfo {
    ip: String,
    port: u16,
    pin: String,
}

struct AppState {
    tx_state_updates: Mutex<Option<mpsc::Sender<String>>>,
    dynamic_island_enabled: Mutex<bool>,
    sync_info: Mutex<Option<SyncInfo>>,
}

fn get_settings_path(app: &AppHandle) -> PathBuf {
    app.path().app_data_dir().unwrap().join("settings.json")
}

fn get_offline_audio_path(app: &AppHandle) -> PathBuf {
    app.path().app_data_dir().unwrap().join("offline_audio")
}

#[tauri::command]
fn store_get(app: AppHandle, key: String) -> Option<String> {
    let path = get_settings_path(&app);
    if let Ok(data) = fs::read_to_string(&path) {
        if let Ok(settings) = serde_json::from_str::<Value>(&data) {
            if let Some(val) = settings.get(&key) {
                if val.is_string() {
                    return Some(val.as_str().unwrap().to_string());
                } else {
                    return Some(val.to_string());
                }
            }
        }
    }
    None
}

#[tauri::command]
fn store_set(app: AppHandle, key: String, value: String) -> bool {
    let path = get_settings_path(&app);
    let mut settings = serde_json::json!({});
    if let Ok(data) = fs::read_to_string(&path) {
        if let Ok(parsed) = serde_json::from_str::<Value>(&data) {
            settings = parsed;
        }
    }

    let parsed_val = serde_json::from_str::<Value>(&value).unwrap_or(Value::String(value));

    if let Some(obj) = settings.as_object_mut() {
        obj.insert(key, parsed_val);
    }

    if let Some(dir) = path.parent() {
        let _ = fs::create_dir_all(dir);
    }

    fs::write(&path, serde_json::to_string(&settings).unwrap()).is_ok()
}

#[tauri::command]
fn save_audio(app: AppHandle, track: Value, audio_data: Vec<u8>) -> bool {
    let dir = get_offline_audio_path(&app);
    let _ = fs::create_dir_all(&dir);

    let meta_path = dir.join("metadata.json");
    let mut tracks: Vec<Value> = vec![];
    if let Ok(data) = fs::read_to_string(&meta_path) {
        if let Ok(parsed) = serde_json::from_str::<Vec<Value>>(&data) {
            tracks = parsed;
        }
    }

    let track_id = track["id"].as_str().unwrap_or("unknown").to_string();
    tracks.retain(|t| t["id"].as_str().unwrap_or("") != track_id);

    let new_entry = serde_json::json!({
        "id": track_id,
        "trackData": track,
        "downloadedAt": std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_millis()
    });
    tracks.push(new_entry);
    let _ = fs::write(&meta_path, serde_json::to_string(&tracks).unwrap());

    let blob_path = dir.join(format!("{}.blob", track_id));
    fs::write(&blob_path, audio_data).is_ok()
}

#[tauri::command]
fn get_audio(app: AppHandle, track_id: String) -> Vec<u8> {
    let path = get_offline_audio_path(&app).join(format!("{}.blob", track_id));
    fs::read(&path).unwrap_or_default()
}

#[tauri::command]
fn delete_audio(app: AppHandle, track_id: String) -> bool {
    let dir = get_offline_audio_path(&app);
    let blob_path = dir.join(format!("{}.blob", track_id));
    let _ = fs::remove_file(blob_path);

    let meta_path = dir.join("metadata.json");
    if let Ok(data) = fs::read_to_string(&meta_path) {
        if let Ok(mut tracks) = serde_json::from_str::<Vec<Value>>(&data) {
            tracks.retain(|t| t["id"].as_str().unwrap_or("") != track_id);
            let _ = fs::write(&meta_path, serde_json::to_string(&tracks).unwrap());
        }
    }
    true
}

#[tauri::command]
fn get_downloaded_tracks(app: AppHandle) -> Vec<Value> {
    let meta_path = get_offline_audio_path(&app).join("metadata.json");
    let mut result = vec![];
    if let Ok(data) = fs::read_to_string(&meta_path) {
        if let Ok(tracks) = serde_json::from_str::<Vec<Value>>(&data) {
            for t in tracks {
                let mut track_data = t["trackData"].clone();
                if let Some(obj) = track_data.as_object_mut() {
                    obj.insert("downloadedAt".to_string(), t["downloadedAt"].clone());
                }
                result.push(track_data);
            }
        }
    }
    result
}

#[tauri::command]
fn player_state_update(app: AppHandle, state: Value) {
    let _ = app.emit("sync-state-to-mini", serde_json::json!({ "state": state }));
}

#[tauri::command]
fn sync_state_to_mobile(state: State<'_, AppState>, state_val: Value) {
    if let Ok(lock) = state.tx_state_updates.lock() {
        if let Some(tx) = lock.as_ref() {
            let _ = tx.try_send(serde_json::to_string(&state_val).unwrap());
        }
    }
}

#[tauri::command]
fn player_command_from_mini(app: AppHandle, command: String) {
    let _ = app.emit("player-command", command);
}

#[tauri::command]
fn update_advanced_controls(state: State<'_, AppState>, config: Value) {
    if let Some(di) = config.get("dynamicIsland") {
        if let Some(b) = di.as_bool() {
            if let Ok(mut lock) = state.dynamic_island_enabled.lock() {
                *lock = b;
            }
        }
    }
}

#[tauri::command]
fn get_mobile_sync_info(state: State<'_, AppState>) -> Option<Value> {
    if let Ok(lock) = state.sync_info.lock() {
        if let Some(info) = lock.as_ref() {
            return Some(serde_json::json!({
                "ip": info.ip,
                "port": info.port,
                "pin": info.pin
            }));
        }
    }
    None
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let (tx, rx) = mpsc::channel(32);

    tauri::Builder::default()
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_http::init())
        .manage(AppState {
            tx_state_updates: Mutex::new(Some(tx)),
            dynamic_island_enabled: Mutex::new(false),
            sync_info: Mutex::new(None),
        })
        .plugin(
            tauri_plugin_log::Builder::default()
                .level(log::LevelFilter::Info)
                .build(),
        )
        .invoke_handler(tauri::generate_handler![
            store_get,
            store_set,
            save_audio,
            get_audio,
            delete_audio,
            get_downloaded_tracks,
            player_state_update,
            sync_state_to_mobile,
            player_command_from_mini,
            update_advanced_controls,
            get_mobile_sync_info
        ])
        .on_window_event(|window, event| {
            if window.label() == "main" {
                match event {
                    tauri::WindowEvent::Destroyed => {
                        let _ = window.app_handle().exit(0);
                    }
                    _ => {}
                }
            }
        })
        .setup(move |app| {
            let handle = app.handle().clone();
            tauri::async_runtime::spawn(async move {
                let sync_state = mobile_sync::start_mobile_sync(handle.clone(), rx).await;
                if let Some(state) = handle.try_state::<AppState>() {
                    if let Ok(mut lock) = state.sync_info.lock() {
                        *lock = Some(SyncInfo {
                            ip: sync_state.ip,
                            port: sync_state.port,
                            pin: sync_state.pin,
                        });
                    }
                }
            });

            let splash_window = app.get_webview_window("splashscreen").unwrap();
            let main_window = app.get_webview_window("main").unwrap();
            let mini_window = app.get_webview_window("mini").unwrap();

            // Set up minimize / restore logic for mini window
            let app_handle = app.handle().clone();
            main_window.on_window_event(move |event| match event {
                tauri::WindowEvent::Focused(focused) => {
                    let is_enabled = {
                        let state: tauri::State<AppState> = app_handle.state();
                        let lock = state.dynamic_island_enabled.lock().unwrap();
                        *lock
                    };
                    if is_enabled {
                        if !*focused {
                            let _ = mini_window.show();
                        } else {
                            let _ = mini_window.hide();
                        }
                    }
                }
                _ => {}
            });

            // Splash screen timeout
            let main_win_clone = app.get_webview_window("main").unwrap();
            tauri::async_runtime::spawn(async move {
                tokio::time::sleep(std::time::Duration::from_secs(4)).await;
                let _ = splash_window.close();
                let _ = main_win_clone.show();
            });

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
