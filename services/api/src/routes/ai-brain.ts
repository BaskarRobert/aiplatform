import { FastifyInstance } from 'fastify';
import { prisma } from '../infra/prisma';
import { authenticate } from '../middleware/auth';
import { AIBrain, ModelRouter, AnthropicAdapter, OpenAIAdapter, GroqAdapter, GoogleAdapter, DeepSeekAdapter } from '@builder/ai-core';
import { RAGEngine, RAGContextPackager } from '@builder/rag';

function createBrain(userId: string) {
  const router = new ModelRouter();
  router.registerAdapter(new AnthropicAdapter());
  router.registerAdapter(new OpenAIAdapter());
  router.registerAdapter(new GroqAdapter());
  router.registerAdapter(new GoogleAdapter());
  router.registerAdapter(new DeepSeekAdapter());

  router.registerRule({
    taskType: 'planning',
    preferredProviders: ['anthropic'],
    fallbackProviders: ['openai', 'deepseek'],
    preferredModels: ['claude-3-sonnet-20240229']
  });

  router.registerRule({
    taskType: 'code_generation',
    preferredProviders: ['openai', 'deepseek'],
    fallbackProviders: ['anthropic', 'groq'],
    preferredModels: ['gpt-4-turbo-preview', 'deepseek-coder']
  });

  router.registerRule({
    taskType: 'fast_draft',
    preferredProviders: ['groq'],
    fallbackProviders: ['openai'],
    preferredModels: ['mixtral-8x7b-32768']
  });

  // Mock RAG for now
  const ragEngine = new RAGEngine({} as any, { embed: async () => [] });
  const ragPackager = new RAGContextPackager(ragEngine);

  return new AIBrain({ router, ragPackager, userId });
}

export async function aiBrainRoutes(app: FastifyInstance) {
  app.post('/generate', { preHandler: authenticate }, async (req, reply) => {
    const { taskType, prompt, systemPrompt, metadata } = req.body as any;

    const connections = await prisma.aIConnection.findMany({
      where: { userId: req.user!.id, status: 'active' }
    });

    if (connections.length === 0) {
      return reply.status(400).send({ error: true, message: 'No AI providers connected' });
    }

    const brain = createBrain(req.user!.id);
    brain.config.router.setUserConnections(req.user!.id, connections as any);

    const result = await brain.generate({
      id: crypto.randomUUID(),
      taskType,
      prompt,
      systemPrompt,
      metadata
    });

    return { result };
  });
}
