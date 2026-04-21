import { 
  AIProviderId, 
  GenerationRequest, 
  GenerationResult, 
  AIProviderConnection 
} from '@builder/shared-types';

export interface ProviderAdapter {
  readonly providerId: AIProviderId;
  testConnection(connection: AIProviderConnection): Promise<{ success: boolean; error?: string }>;
  generate(connection: AIProviderConnection, request: GenerationRequest): Promise<GenerationResult>;
  stream(connection: AIProviderConnection, request: GenerationRequest): AsyncIterableIterator<GenerationResult>;
  listModels(connection: AIProviderConnection): Promise<string[]>;
}
