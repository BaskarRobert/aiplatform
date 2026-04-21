import { FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from '../infra/prisma';

declare module 'fastify' {
  interface FastifyRequest {
    user?: { id: string; email: string; name: string };
  }
}

export async function authenticate(request: FastifyRequest, reply: FastifyReply) {
  try {
    const token = request.headers.authorization?.replace('Bearer ', '');
    if (!token) throw new Error('No token provided');

    const decoded = await request.jwtVerify<{ sub: string }>();
    const user = await prisma.user.findUnique({ where: { id: decoded.sub } });

    if (!user) throw new Error('User not found');

    request.user = {
      id: user.id,
      email: user.email,
      name: user.name
    };
  } catch (err) {
    reply.status(401).send({ error: true, message: 'Unauthorized' });
  }
}
