import Fastify, { type FastifyError, type FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import sensible from '@fastify/sensible';
import { config } from './config.js';
import { authRoutes } from './routes/auth.js';
import { projectRoutes } from './routes/projects.js';
import { uploadsRoutes } from './routes/uploads.js';
import { messageRoutes } from './routes/messages.js';
import { contractorRoutes } from './routes/contractors.js';
import { adminRoutes } from './routes/admin.js';

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: { transport: { target: 'pino-pretty', options: { colorize: true } } },
  });

  await app.register(cors, {
    origin: config.CORS_ORIGIN === '*' ? true : config.CORS_ORIGIN.split(',').map((s) => s.trim()),
    credentials: true,
  });
  await app.register(sensible);

  app.get('/health', async () => ({
    ok: true,
    service: 'ana-zagi-server',
    time: new Date().toISOString(),
    devOtpBypass: config.DEV_OTP_BYPASS,
  }));

  await app.register(uploadsRoutes);
  await app.register(authRoutes);
  await app.register(projectRoutes);
  await app.register(messageRoutes);
  await app.register(contractorRoutes);
  await app.register(adminRoutes);

  app.setErrorHandler((err: FastifyError, req, reply) => {
    req.log.error({ err }, 'Unhandled error');
    const status = err.statusCode && err.statusCode >= 400 ? err.statusCode : 500;
    reply.code(status).send({ error: err.message || 'Internal error' });
  });

  return app;
}
