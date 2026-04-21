import { AIProviderId, GenerationRequest, GenerationResult, AIProviderConnection } from '@builder/shared-types';
import { ProviderAdapter } from './base';

export class OpenAIAdapter implements ProviderAdapter {
  readonly providerId: AIProviderId = 'openai';
  private baseUrl = 'https://api.openai.com/v1';

  async testConnection(connection: AIProviderConnection): Promise<{ success: boolean; error?: string }> {
    try {
      const res = await fetch(`${this.baseUrl}/models`, {
        headers: { Authorization: `Bearer ${connection.credentials.apiKey}` }
      });
      return { success: res.ok, error: res.ok ? undefined : await res.text() };
    } catch (e) {
      return { success: false, error: (e as Error).message };
    }
  }

  async generate(connection: AIProviderConnection, request: GenerationRequest): Promise<GenerationResult> {
    const start = Date.now();
    const model = request.model || connection.config.defaultModel || 'gpt-4-turbo-preview';

    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${connection.credentials.apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [
          ...(request.systemPrompt ? [{ role: 'system', content: request.systemPrompt }] : []),
          { role: 'user', content: request.prompt }
        ],
        temperature: request.temperature ?? 0.7,
        max_tokens: request.maxTokens
      })
    });

    if (!res.ok) throw new Error(`OpenAI error: ${await res.text()}`);
    const data = await res.json();
    const choice = data.choices?.[0];

    return {
      id: crypto.randomUUID(),
      requestId: request.id,
      content: choice?.message?.content || '',
      model,
      providerId: this.providerId,
      usage: {
        promptTokens: data.usage?.prompt_tokens || 0,
        completionTokens: data.usage?.completion_tokens || 0,
        totalTokens: data.usage?.total_tokens || 0
      },
      finishReason: choice?.finish_reason || 'stop',
      latencyMs: Date.now() - start
    };
  }

  async *stream(connection: AIProviderConnection, request: GenerationRequest): AsyncIterableIterator<GenerationResult> {
    yield await this.generate(connection, request);
  }

  async listModels(connection: AIProviderConnection): Promise<string[]> {
    return ['gpt-4-turbo-preview', 'gpt-4', 'gpt-3.5-turbo'];
  }
}
