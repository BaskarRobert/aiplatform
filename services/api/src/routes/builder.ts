import { FastifyInstance } from 'fastify';
import { prisma } from '../infra/prisma';
import { authenticate } from '../middleware/auth';
import { AIBrain, ModelRouter, PromptBuilder, AnthropicAdapter, OpenAIAdapter, GroqAdapter, GoogleAdapter, DeepSeekAdapter } from '@builder/ai-core';
import { RAGEngine, RAGContextPackager } from '@builder/rag';

function createBuilderBrain(userId: string) {
  const router = new ModelRouter();
  router.registerAdapter(new AnthropicAdapter());
  router.registerAdapter(new OpenAIAdapter());
  router.registerAdapter(new GroqAdapter());
  router.registerAdapter(new GoogleAdapter());
  router.registerAdapter(new DeepSeekAdapter());

  router.registerRule({
    taskType: 'planning',
    preferredProviders: ['anthropic'],
    fallbackProviders: ['openai'],
    preferredModels: ['claude-3-sonnet-20240229']
  });

  const ragEngine = new RAGEngine({} as any, { embed: async () => [] });
  const ragPackager = new RAGContextPackager(ragEngine);
  const brain = new AIBrain({ router, ragPackager, userId });
  return new PromptBuilder(brain);
}

export async function builderRoutes(app: FastifyInstance) {
  app.post('/blueprint', { preHandler: authenticate }, async (req, reply) => {
    const { prompt, projectId } = req.body as any;

    const connections = await prisma.aIConnection.findMany({
      where: { userId: req.user!.id, status: 'active' }
    });

    if (connections.length === 0) {
      return reply.status(400).send({ error: true, message: 'No AI providers connected' });
    }

    const builder = createBuilderBrain(req.user!.id);
    builder.brain.config.router.setUserConnections(req.user!.id, connections as any);

    const { blueprint, tasks } = await builder.buildBlueprint(prompt, projectId);

    // Update project with blueprint
    await prisma.project.update({
      where: { id: projectId },
      data: { blueprint: blueprint as any, status: 'generating' }
    });

    return { blueprint, tasks };
  });
}
