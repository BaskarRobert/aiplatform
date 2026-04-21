import { FastifyInstance } from 'fastify';
import { prisma } from '../infra/prisma';
import { authenticate } from '../middleware/auth';
import { redis } from '../infra/redis';

export async function previewRoutes(app: FastifyInstance) {
  app.post('/start', { preHandler: authenticate }, async (req, reply) => {
    const { projectId } = req.body as any;

    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) return reply.status(404).send({ error: true, message: 'Project not found' });

    // In production, this would spin up a container or use the desktop runtime
    const sessionId = crypto.randomUUID();
    const previewUrl = `${process.env.APP_URL}/preview/${sessionId}`;

    await redis.setex(`preview:${sessionId}`, 3600, JSON.stringify({
      projectId,
      status: 'running',
      url: previewUrl,
      startedAt: new Date().toISOString()
    }));

    return { session: { id: sessionId, url: previewUrl, status: 'running' } };
  });

  app.post('/stop', { preHandler: authenticate }, async (req) => {
    const { sessionId } = req.body as any;
    await redis.del(`preview:${sessionId}`);
    return { success: true };
  });

  app.get('/:projectId/status', { preHandler: authenticate }, async (req) => {
    const { projectId } = req.params as any;
    // Return preview status from redis or desktop node
    return { status: 'idle' };
  });
}
