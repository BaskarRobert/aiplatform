import { 
  DesktopNodeRegistration, 
  LocalRuntimeState, 
  DesktopSyncPayload 
} from '@builder/shared-types';

export interface DesktopNodeStore {
  register(node: DesktopNodeRegistration): Promise<void>;
  updateStatus(nodeId: string, status: DesktopNodeRegistration['status']): Promise<void>;
  getNode(nodeId: string): Promise<DesktopNodeRegistration | null>;
  getUserNodes(userId: string): Promise<DesktopNodeRegistration[]>;
  saveState(state: LocalRuntimeState): Promise<void>;
  getState(nodeId: string): Promise<LocalRuntimeState | null>;
}

export class DesktopNodeManager {
  constructor(private store: DesktopNodeStore) {}

  async registerNode(node: Omit<DesktopNodeRegistration, 'registeredAt'>): Promise<DesktopNodeRegistration> {
    const full: DesktopNodeRegistration = {
      ...node,
      registeredAt: new Date()
    };
    await this.store.register(full);
    return full;
  }

  async heartbeat(nodeId: string): Promise<void> {
    await this.store.updateStatus(nodeId, 'online');
  }

  async syncFromDesktop(payload: DesktopSyncPayload): Promise<void> {
    // Validate and apply sync
  }

  async getActiveNodeForUser(userId: string): Promise<DesktopNodeRegistration | null> {
    const nodes = await this.store.getUserNodes(userId);
    return nodes.find(n => n.status === 'online') || null;
  }
}

export { DesktopNodeRegistration, LocalRuntimeState, DesktopSyncPayload };
