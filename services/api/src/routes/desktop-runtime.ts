import { FastifyInstance } from 'fastify';
import { prisma } from '../infra/prisma';
import { authenticate } from '../middleware/auth';

export async function desktopRoutes(app: FastifyInstance) {
  app.post('/nodes/register', { preHandler: authenticate }, async (req) => {
    const { deviceName, platform, version, capabilities, localAddresses } = req.body as any;

    const node = await prisma.desktopNode.create({
      data: {
        userId: req.user!.id,
        deviceName,
        platform,
        version,
        capabilities: capabilities || [],
        localAddresses: localAddresses || [],
        status: 'online'
      }
    });

    return { node };
  });

  app.post('/nodes/:id/heartbeat', { preHandler: authenticate }, async (req) => {
    const { id } = req.params as any;
    await prisma.desktopNode.update({
      where: { nodeId: id },
      data: { lastSeenAt: new Date(), status: 'online' }
    });
    return { success: true };
  });

  app.get('/nodes', { preHandler: authenticate }, async (req) => {
    const nodes = await prisma.desktopNode.findMany({
      where: { userId: req.user!.id },
      orderBy: { lastSeenAt: 'desc' }
    });
    return { nodes };
  });

  app.post('/nodes/:id/command', { preHandler: authenticate }, async (req, reply) => {
    const { id } = req.params as any;
    const { command, payload } = req.body as any;

    // In production, push command via WebSocket to desktop node
    // For now, store in redis for polling
    return { queued: true, command, nodeId: id };
  });

  app.post('/sync', { preHandler: authenticate }, async (req) => {
    const { nodeId, projectId, files, deletedFiles } = req.body as any;

    // Apply file changes to project
    for (const file of files) {
      await prisma.projectFile.upsert({
        where: { projectId_path: { projectId, path: file.path } },
        update: { content: file.content, checksum: file.checksum },
        create: {
          projectId,
          path: file.path,
          content: file.content,
          language: 'typescript',
          sizeBytes: Buffer.byteLength(file.content),
          checksum: file.checksum,
          createdBy: req.user!.id
        }
      });
    }

    for (const path of deletedFiles) {
      await prisma.projectFile.deleteMany({
        where: { projectId, path }
      });
    }

    return { synced: true };
  });
}
