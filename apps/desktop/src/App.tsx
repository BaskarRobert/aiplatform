import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/tauri";

function App() {
  const [nodeStatus, setNodeStatus] = useState("offline");
  const [projects, setProjects] = useState<string[]>([]);

  useEffect(() => {
    registerNode();
  }, []);

  async function registerNode() {
    try {
      await invoke("register_node", {
        deviceName: "Desktop Node",
        platform: "macos",
        version: "0.1.0",
      });
      setNodeStatus("online");
      fetchProjects();
    } catch (e) {
      console.error(e);
    }
  }

  async function fetchProjects() {
    try {
      const result = await invoke("get_local_projects");
      setProjects(result as string[]);
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <div className="min-h-screen bg-neutral-900 text-white p-6">
      <header className="mb-8">
        <h1 className="text-2xl font-bold">AI Builder Desktop</h1>
        <div className="flex items-center gap-2 mt-2">
          <div className={`h-2 w-2 rounded-full ${nodeStatus === "online" ? "bg-green-500" : "bg-red-500"}`} />
          <span className="text-sm text-neutral-400">{nodeStatus}</span>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-neutral-800 rounded-lg p-4">
          <h2 className="font-semibold mb-4">Local Projects</h2>
          {projects.length === 0 ? (
            <p className="text-sm text-neutral-400">No local projects synced yet.</p>
          ) : (
            <ul className="space-y-2">
              {projects.map((p) => (
                <li key={p} className="text-sm p-2 bg-neutral-700 rounded">{p}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-neutral-800 rounded-lg p-4">
          <h2 className="font-semibold mb-4">Runtime Controls</h2>
          <div className="space-y-2">
            <button className="w-full p-2 bg-blue-600 rounded text-sm hover:bg-blue-500 transition-colors">
              Start Preview Server
            </button>
            <button className="w-full p-2 bg-green-600 rounded text-sm hover:bg-green-500 transition-colors">
              Run Build
            </button>
            <button className="w-full p-2 bg-purple-600 rounded text-sm hover:bg-purple-500 transition-colors">
              Start Local Host
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
