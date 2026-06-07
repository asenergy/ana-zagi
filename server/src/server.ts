import { buildApp } from './app.js';
import { config } from './config.js';
import { connectMongo } from './db/mongoose.js';
import { attachSocketServer } from './realtime/socket.js';

async function main(): Promise<void> {
  await connectMongo();
  const app = await buildApp();
  await app.listen({ port: config.PORT, host: '0.0.0.0' });
  attachSocketServer(app, app.server);
  app.log.info(`API ready on http://0.0.0.0:${config.PORT} (Socket.IO mounted)`);
}

main().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
