import { 
  UnifiedGenerationInterface, 
  GenerationRequest, 
  GenerationResult,
  TaskType,
  RetrievalContext 
} from '@builder/shared-types';
import { ModelRouter } from '../router/model-router';

export interface RAGContextPackager {
  packageContext(params: { projectId?: string; query: string; taskType: TaskType }): Promise<RetrievalContext[]>;
}

export interface BrainConfig {
  router: ModelRouter;
  ragPackager: RAGContextPackager;
  userId: string;
}

export class AIBrain implements UnifiedGenerationInterface {
  constructor(private config: BrainConfig) {}

  async generate(request: GenerationRequest): Promise<GenerationResult> {
    const contexts = await this.config.ragPackager.packageContext({
      projectId: request.metadata?.projectId as string | undefined,
      query: request.prompt,
      taskType: request.taskType
    });

    const enrichedRequest: GenerationRequest = {
      ...request,
      context: [...(request.context || []), ...contexts],
      systemPrompt: this.buildSystemPrompt(request.taskType, request.systemPrompt, contexts)
    };

    const { result } = await this.config.router.route(this.config.userId, enrichedRequest);
    return result;
  }

  async *stream(request: GenerationRequest): AsyncIterableIterator<GenerationResult> {
    const result = await this.generate(request);
    yield result;
  }

  private buildSystemPrompt(
    taskType: TaskType, 
    basePrompt?: string, 
    contexts?: RetrievalContext[]
  ): string {
    const parts: string[] = [];
    if (basePrompt) parts.push(basePrompt);
    parts.push(`You are operating in task mode: ${taskType}.`);

    if (contexts?.length) {
      parts.push('\nRelevant context from the workspace:');
      for (const ctx of contexts) {
        parts.push(`[Source: ${ctx.source}]\n${ctx.content}`);
      }
    }

    return parts.join('\n\n');
  }
}
