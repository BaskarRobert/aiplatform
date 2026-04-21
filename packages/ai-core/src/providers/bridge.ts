import { AIProviderId, AIProviderConnection, GenerationRequest, GenerationResult } from '@builder/shared-types';
import { ProviderAdapter } from './base';

export class ProviderBridge {
  private adapters: Map<AIProviderId, ProviderAdapter> = new Map();

  register(adapter: ProviderAdapter): void {
    this.adapters.set(adapter.providerId, adapter);
  }

  getAdapter(providerId: AIProviderId): ProviderAdapter | undefined {
    return this.adapters.get(providerId);
  }

  async testAll(connections: AIProviderConnection[]): Promise<{ providerId: AIProviderId; success: boolean; error?: string }[]> {
    const results = [];
    for (const conn of connections) {
      const adapter = this.adapters.get(conn.providerId);
      if (adapter) {
        const result = await adapter.testConnection(conn);
        results.push({ providerId: conn.providerId, ...result });
      }
    }
    return results;
  }
}
