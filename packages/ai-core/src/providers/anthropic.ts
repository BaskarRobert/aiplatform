import { AIProviderId, GenerationRequest, GenerationResult, AIProviderConnection } from '@builder/shared-types';
import { ProviderAdapter } from './base';

export class AnthropicAdapter implements ProviderAdapter {
  readonly providerId: AIProviderId = 'anthropic';
  private baseUrl = 'https://api.anthropic.com/v1';

  async testConnection(connection: AIProviderConnection): Promise<{ success: boolean; error?: string }> {
    try {
      const res = await fetch(`${this.baseUrl}/models`, {
        headers: { 'x-api-key': connection.credentials.apiKey || '', 'anthropic-version': '2023-06-01' }
      });
      return { success: res.ok, error: res.ok ? undefined : await res.text() };
    } catch (e) {
      return { success: false, error: (e as Error).message };
    }
  }

  async generate(connection: AIProviderConnection, request: GenerationRequest): Promise<GenerationResult> {
    const start = Date.now();
    const model = request.model || connection.config.defaultModel || 'claude-3-sonnet-20240229';

    const res = await fetch(`${this.baseUrl}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': connection.credentials.apiKey || '',
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model,
        max_tokens: request.maxTokens || 4096,
        temperature: request.temperature ?? 0.7,
        system: request.systemPrompt,
        messages: [{ role: 'user', content: request.prompt }]
      })
    });

    if (!res.ok) throw new Error(`Anthropic error: ${await res.text()}`);
    const data = await res.json();

    return {
      id: crypto.randomUUID(),
      requestId: request.id,
      content: data.content?.[0]?.text || '',
      model,
      providerId: this.providerId,
      usage: {
        promptTokens: data.usage?.input_tokens || 0,
        completionTokens: data.usage?.output_tokens || 0,
        totalTokens: (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0)
      },
      finishReason: data.stop_reason || 'stop',
      latencyMs: Date.now() - start
    };
  }

  async *stream(connection: AIProviderConnection, request: GenerationRequest): AsyncIterableIterator<GenerationResult> {
    // Simplified: delegate to generate for scaffolding
    yield await this.generate(connection, request);
  }

  async listModels(connection: AIProviderConnection): Promise<string[]> {
    return [
      'claude-3-opus-20240229',
      'claude-3-sonnet-20240229',
      'claude-3-haiku-20240307'
    ];
  }
}
