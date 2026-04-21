import { 
  WorkspaceProject, 
  ProjectFile, 
  FileVersion, 
  WorkspaceMemory 
} from '@builder/shared-types';

export interface StorageAdapter {
  createProject(project: WorkspaceProject): Promise<WorkspaceProject>;
  getProject(id: string): Promise<WorkspaceProject | null>;
  updateProject(id: string, updates: Partial<WorkspaceProject>): Promise<WorkspaceProject>;
  deleteProject(id: string): Promise<void>;

  saveFile(file: ProjectFile): Promise<ProjectFile>;
  getFile(projectId: string, path: string): Promise<ProjectFile | null>;
  getProjectFiles(projectId: string): Promise<ProjectFile[]>;
  deleteFile(id: string): Promise<void>;

  saveVersion(version: FileVersion): Promise<FileVersion>;
  getVersions(fileId: string): Promise<FileVersion[]>;

  saveMemory(entry: WorkspaceMemory): Promise<WorkspaceMemory>;
  getMemory(projectId: string, type?: string): Promise<WorkspaceMemory[]>;
}

export class ProjectManager {
  constructor(private storage: StorageAdapter) {}

  async createProject(input: Omit<WorkspaceProject, 'id' | 'createdAt' | 'updatedAt'>): Promise<WorkspaceProject> {
    const project: WorkspaceProject = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    return this.storage.createProject(project);
  }

  async saveFile(file: Omit<ProjectFile, 'id' | 'createdAt' | 'updatedAt'>): Promise<ProjectFile> {
    const existing = await this.storage.getFile(file.projectId, file.path);
    if (existing) {
      await this.storage.saveVersion({
        id: crypto.randomUUID(),
        fileId: existing.id,
        content: existing.content,
        checksum: existing.checksum,
        createdAt: new Date(),
        createdBy: existing.createdBy
      });

      const updated: ProjectFile = {
        ...existing,
        ...file,
        updatedAt: new Date()
      };
      return this.storage.saveFile(updated);
    }

    const newFile: ProjectFile = {
      ...file,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    return this.storage.saveFile(newFile);
  }

  async getProjectSnapshot(projectId: string): Promise<{ project: WorkspaceProject; files: ProjectFile[]; memory: WorkspaceMemory[] }> {
    const [project, files, memory] = await Promise.all([
      this.storage.getProject(projectId),
      this.storage.getProjectFiles(projectId),
      this.storage.getMemory(projectId)
    ]);

    if (!project) throw new Error('Project not found');
    return { project, files, memory };
  }
}

export { StorageAdapter, ProjectManager };
