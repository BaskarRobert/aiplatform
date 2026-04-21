import { FastifyInstance } from 'fastify';
import { prisma } from '../infra/prisma';
import { authenticate } from '../middleware/auth';

export async function workspaceRoutes(app: FastifyInstance) {
  // Projects
  app.get('/projects', { preHandler: authenticate }, async (req) => {
    const workspace = await prisma.workspace.findFirst({
      where: { ownerId: req.user!.id }
    });

    const projects = await prisma.project.findMany({
      where: { workspaceId: workspace?.id },
      orderBy: { updatedAt: 'desc' }
    });

    return { projects };
  });

  app.post('/projects', { preHandler: authenticate }, async (req, reply) => {
    const { name, description, type } = req.body as any;

    const workspace = await prisma.workspace.findFirst({
      where: { ownerId: req.user!.id }
    });

    if (!workspace) return reply.status(404).send({ error: true, message: 'Workspace not found' });

    const project = await prisma.project.create({
      data: {
        workspaceId: workspace.id,
        name,
        description,
        type,
        createdBy: req.user!.id
      }
    });

    return { project };
  });

  app.get('/projects/:id', { preHandler: authenticate }, async (req, reply) => {
    const { id } = req.params as any;
    const project = await prisma.project.findUnique({
      where: { id },
      include: { files: true, memories: true }
    });

    if (!project) return reply.status(404).send({ error: true, message: 'Project not found' });
    return { project };
  });

  // Files
  app.get('/projects/:id/files', { preHandler: authenticate }, async (req) => {
    const { id } = req.params as any;
    const files = await prisma.projectFile.findMany({
      where: { projectId: id },
      orderBy: { path: 'asc' }
    });
    return { files };
  });

  app.post('/projects/:id/files', { preHandler: authenticate }, async (req, reply) => {
    const { id } = req.params as any;
    const { path: filePath, content, language } = req.body as any;

    const checksum = Buffer.from(content).toString('base64');

    const file = await prisma.projectFile.upsert({
      where: { projectId_path: { projectId: id, path: filePath } },
      update: { content, language, checksum, updatedAt: new Date() },
      create: {
        projectId: id,
        path: filePath,
        content,
        language: language || 'typescript',
        sizeBytes: Buffer.byteLength(content),
        checksum,
        createdBy: req.user!.id
      }
    });

    return { file };
  });

  app.get('/projects/:id/files/*', { preHandler: authenticate }, async (req, reply) => {
    const { id } = req.params as any;
    const filePath = (req.params as any)['*'];

    const file = await prisma.projectFile.findUnique({
      where: { projectId_path: { projectId: id, path: filePath } }
    });

    if (!file) return reply.status(404).send({ error: true, message: 'File not found' });
    return { file };
  });
}
