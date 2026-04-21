import fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import websocket from '@fastify/websocket';
import dotenv from 'dotenv';
import { authRoutes } from './routes/auth';
import { aiConnectionRoutes } from './routes/ai-connections';
import { aiBrainRoutes } from './routes/ai-brain';
import { builderRoutes } from './routes/builder';
import { workspaceRoutes } from './routes/workspace';
import { previewRoutes } from './routes/preview';
import { deployRoutes } from './routes/deploy';
import { desktopRoutes } from './routes/desktop-runtime';
import { jobRoutes } from './routes/jobs';
import { errorHandler } from './middleware/error-handler';

dotenv.config();

const app = fastify({
  logger: {
    level: 'info',
    transport: process.env.NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined
  }
});

async function main() {
  await app.register(cors, { origin: process.env.APP_URL || true, credentials: true });
  await app.register(jwt, { secret: process.env.JWT_SECRET || 'dev-secret-change-me' });
  await app.register(websocket);

  app.setErrorHandler(errorHandler);

  // Health check
  app.get('/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }));

  // Register routes
  await app.register(authRoutes, { prefix: '/auth' });
  await app.register(aiConnectionRoutes, { prefix: '/ai/connections' });
  await app.register(aiBrainRoutes, { prefix: '/ai' });
  await app.register(builderRoutes, { prefix: '/builder' });
  await app.register(workspaceRoutes, { prefix: '/workspace' });
  await app.register(previewRoutes, { prefix: '/preview' });
  await app.register(deployRoutes, { prefix: '/deploy' });
  await app.register(desktopRoutes, { prefix: '/desktop' });
  await app.register(jobRoutes, { prefix: '/jobs' });

  // WebSocket for desktop nodes and real-time updates
  app.register(async function (fastify) {
    fastify.get('/ws', { websocket: true }, (connection, req) => {
      connection.socket.on('message', (message: any) => {
        const data = JSON.parse(message.toString());
        // Route to appropriate handler based on data.type
        if (data.type === 'desktop_heartbeat') {
          // Update desktop node status
        }
      });
    });
  });

  const port = parseInt(process.env.PORT || '4000');
  await app.listen({ port, host: '0.0.0.0' });
  app.log.info(`Server running on port ${port}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
