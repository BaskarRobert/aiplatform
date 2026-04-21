import { AIProviderId, GenerationRequest, GenerationResult, AIProviderConnection } from '@builder/shared-types';
import { ProviderAdapter } from './base';

export class GoogleAdapter implements ProviderAdapter {
  readonly providerId: AIProviderId = 'google';
  private baseUrl = 'https://generativelanguage.googleapis.com/v1beta';

  async testConnection(connection: AIProviderConnection): Promise<{ success: boolean; error?: string }> {
    try {
      const res = await fetch(`${this.baseUrl}/models?key=${connection.credentials.apiKey}`);
      return { success: res.ok, error: res.ok ? undefined : await res.text() };
    } catch (e) {
      return { success: false, error: (e as Error).message };
    }
  }

  async generate(connection: AIProviderConnection, request: GenerationRequest): Promise<GenerationResult> {
    const start = Date.now();
    const model = request.model || connection.config.defaultModel || 'gemini-pro';

    const res = await fetch(`${this.baseUrl}/models/${model}:generateContent?key=${connection.credentials.apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: request.prompt }] }],
        generationConfig: {
          temperature: request.temperature ?? 0.7,
          maxOutputTokens: request.maxTokens
        }
      })
    });

    if (!res.ok) throw new Error(`Google error: ${await res.text()}`);
    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';

    return {
      id: crypto.randomUUID(),
      requestId: request.id,
      content: text,
      model,
      providerId: this.providerId,
      usage: {
        promptTokens: 0,
        completionTokens: 0,
        totalTokens: 0
      },
      finishReason: data.candidates?.[0]?.finishReason || 'stop',
      latencyMs: Date.now() - start
    };
  }

  async *stream(connection: AIProviderConnection, request: GenerationRequest): AsyncIterableIterator<GenerationResult> {
    yield await this.generate(connection, request);
  }

  async listModels(connection: AIProviderConnection): Promise<string[]> {
    return ['gemini-pro', 'gemini-pro-vision'];
  }
}
