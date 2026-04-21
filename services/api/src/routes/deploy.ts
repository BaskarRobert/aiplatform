import { FastifyInstance } from 'fastify';
import { prisma } from '../infra/prisma';
import { authenticate } from '../middleware/auth';

export async function deployRoutes(app: FastifyInstance) {
  app.get('/configs', { preHandler: authenticate }, async (req) => {
    const { projectId } = req.query as any;
    const configs = await prisma.deployment.findMany({ where: { projectId } });
    return { configs };
  });

  app.post('/configs', { preHandler: authenticate }, async (req, reply) => {
    const { projectId, target, branch, buildCommand, outputDir, envVars, customDomain } = req.body as any;

    const config = await prisma.deployment.create({
      data: {
        projectId,
        target,
        branch: branch || 'main',
        buildCommand,
        outputDir,
        envVars: envVars || {},
        customDomain,
        sslEnabled: true
      }
    });

    return { config };
  });

  app.post('/:configId/trigger', { preHandler: authenticate }, async (req, reply) => {
    const { configId } = req.params as any;

    const config = await prisma.deployment.findUnique({ where: { id: configId } });
    if (!config) return reply.status(404).send({ error: true, message: 'Config not found' });

    const run = await prisma.deploymentRun.create({
      data: {
        configId,
        status: 'building',
        version: `v${Date.now()}`,
        logs: []
      }
    });

    // In production, queue a background job for actual deployment
    return { run };
  });

  app.get('/runs/:id', { preHandler: authenticate }, async (req, reply) => {
    const { id } = req.params as any;
    const run = await prisma.deploymentRun.findUnique({ where: { id } });
    if (!run) return reply.status(404).send({ error: true, message: 'Run not found' });
    return { run };
  });
}
