import { FastifyInstance } from 'fastify';
import { prisma } from '../infra/prisma';
import { authenticate } from '../middleware/auth';

export async function aiConnectionRoutes(app: FastifyInstance) {
  app.get('/', { preHandler: authenticate }, async (req) => {
    const connections = await prisma.aIConnection.findMany({
      where: { userId: req.user!.id }
    });
    return { connections };
  });

  app.post('/', { preHandler: authenticate }, async (req, reply) => {
    const { providerId, authMethod, credentials, config } = req.body as any;

    const connection = await prisma.aIConnection.upsert({
      where: { userId_providerId: { userId: req.user!.id, providerId } },
      update: { authMethod, credentials, config, status: 'active' },
      create: {
        userId: req.user!.id,
        providerId,
        authMethod,
        credentials,
        config: config || {}
      }
    });

    return { connection };
  });

  app.delete('/:id', { preHandler: authenticate }, async (req, reply) => {
    const { id } = req.params as any;
    await prisma.aIConnection.deleteMany({
      where: { id, userId: req.user!.id }
    });
    return { success: true };
  });
}
