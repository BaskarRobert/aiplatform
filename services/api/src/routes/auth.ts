import { FastifyInstance } from 'fastify';
import bcrypt from 'bcryptjs';
import { prisma } from '../infra/prisma';
import { authenticate } from '../middleware/auth';

export async function authRoutes(app: FastifyInstance) {
  app.post('/register', async (req, reply) => {
    const { email, password, name } = req.body as any;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return reply.status(409).send({ error: true, message: 'Email already registered' });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { email, name, passwordHash }
    });

    // Create default workspace
    await prisma.workspace.create({
      data: {
        name: `${name}'s Workspace`,
        slug: `ws-${user.id.slice(0, 8)}`,
        ownerId: user.id
      }
    });

    const token = await reply.jwtSign({ sub: user.id });
    return { user: { id: user.id, email: user.email, name: user.name }, token };
  });

  app.post('/login', async (req, reply) => {
    const { email, password } = req.body as any;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash) {
      return reply.status(401).send({ error: true, message: 'Invalid credentials' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return reply.status(401).send({ error: true, message: 'Invalid credentials' });

    const token = await reply.jwtSign({ sub: user.id });
    return { user: { id: user.id, email: user.email, name: user.name }, token };
  });

  app.get('/me', { preHandler: authenticate }, async (req) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { workspaces: true }
    });
    return { user };
  });
}
