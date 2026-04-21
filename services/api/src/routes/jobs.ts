import { FastifyInstance } from 'fastify';
import { authenticate } from '../middleware/auth';
import { redis } from '../infra/redis';

export async function jobRoutes(app: FastifyInstance) {
  app.post('/enqueue', { preHandler: authenticate }, async (req) => {
    const { type, payload, priority } = req.body as any;

    const job = {
      id: crypto.randomUUID(),
      type,
      payload,
      priority: priority || 5,
      status: 'queued',
      createdAt: new Date().toISOString()
    };

    await redis.lpush('jobs:queue', JSON.stringify(job));

    return { job };
  });

  app.get('/:id', { preHandler: authenticate }, async (req, reply) => {
    const { id } = req.params as any;
    // In production, fetch from BullMQ or database
    return { job: { id, status: 'queued' } };
  });
}
