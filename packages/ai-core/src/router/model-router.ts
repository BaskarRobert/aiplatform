import { 
  TaskType, 
  AIProviderId, 
  GenerationRequest, 
  GenerationResult, 
  ModelRoutingRule,
  AIProviderConnection 
} from '@builder/shared-types';
import { ProviderAdapter } from '../providers/base';

export class ModelRouter {
  private rules: Map<TaskType, ModelRoutingRule> = new Map();
  private adapters: Map<AIProviderId, ProviderAdapter> = new Map();
  private connections: Map<string, AIProviderConnection> = new Map();

  registerRule(rule: ModelRoutingRule): void {
    this.rules.set(rule.taskType, rule);
  }

  registerAdapter(adapter: ProviderAdapter): void {
    this.adapters.set(adapter.providerId, adapter);
  }

  setUserConnections(userId: string, connections: AIProviderConnection[]): void {
    for (const conn of connections) {
      if (conn.status === 'active') {
        this.connections.set(`${userId}:${conn.providerId}`, conn);
      }
    }
  }

  async route(
    userId: string, 
    request: GenerationRequest
  ): Promise<{ result: GenerationResult; providerId: AIProviderId; model: string }> {
    const rule = this.rules.get(request.taskType);
    if (!rule) throw new Error(`No routing rule for task type: ${request.taskType}`);

    const candidates = [...rule.preferredProviders, ...rule.fallbackProviders];

    for (const providerId of candidates) {
      const conn = this.connections.get(`${userId}:${providerId}`);
      if (!conn) continue;

      const adapter = this.adapters.get(providerId);
      if (!adapter) continue;

      try {
        const model = request.model ?? rule.preferredModels[0] ?? 'default';
        const result = await adapter.generate(conn, { ...request, model });
        return { result, providerId, model };
      } catch (err) {
        console.warn(`Provider ${providerId} failed for task ${request.taskType}`, err);
        continue;
      }
    }

    throw new Error(`All providers exhausted for task type: ${request.taskType}`);
  }
}
