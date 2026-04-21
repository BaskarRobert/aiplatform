#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::sync::Mutex;
use tauri::State;

struct AppState {
  node_id: Mutex<String>,
  projects: Mutex<Vec<String>>,
}

#[tauri::command]
fn register_node(
  state: State<AppState>,
  device_name: String,
  platform: String,
  version: String,
) -> Result<String, String> {
  let node_id = uuid::Uuid::new_v4().to_string();
  *state.node_id.lock().unwrap() = node_id.clone();

  // In production, register with cloud API via HTTP
  println!("Registering node: {} on {}", device_name, platform);

  Ok(node_id)
}

#[tauri::command]
fn get_local_projects(state: State<AppState>) -> Result<Vec<String>, String> {
  let projects = state.projects.lock().unwrap().clone();
  Ok(projects)
}

#[tauri::command]
fn start_local_preview(project_path: String) -> Result<String, String> {
  // Spawn dev server process
  println!("Starting preview for: {}", project_path);
  Ok("http://localhost:3000".to_string())
}

#[tauri::command]
fn run_local_build(project_path: String) -> Result<String, String> {
  println!("Running build for: {}", project_path);
  Ok("Build completed".to_string())
}

fn main() {
  tauri::Builder::default()
    .manage(AppState {
      node_id: Mutex::new(String::new()),
      projects: Mutex::new(vec!["demo-project".to_string()]),
    })
    .invoke_handler(tauri::generate_handler![
      register_node,
      get_local_projects,
      start_local_preview,
      run_local_build,
    ])
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
