export interface StorageAdapter {
  upload(path: string, content: Buffer): Promise<string>;
  download(path: string): Promise<Buffer>;
  delete(path: string): Promise<void>;
  list(prefix: string): Promise<string[]>;
}

export interface ExternalStorageConfig {
  provider: "google_drive" | "dropbox" | "onedrive";
  accessToken: string;
  refreshToken?: string;
}

export class ExternalStorageManager {
  private adapters: Map<string, StorageAdapter> = new Map();

  register(name: string, adapter: StorageAdapter): void {
    this.adapters.set(name, adapter);
  }

  getAdapter(name: string): StorageAdapter | undefined {
    return this.adapters.get(name);
  }
}

export { StorageAdapter, ExternalStorageConfig };
