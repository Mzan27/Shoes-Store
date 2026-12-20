import { env } from './config/env.js';
import { store } from './config/firestore.js';
import { createApp } from './app.js';

async function bootstrap() {
  await store.init();
  const app = createApp();

  app.listen(env.port, env.host, () => {
    const status = store.getStatus();
    console.log('==========================================================');
    console.log('🚀 StepUp Shoes Store — Node.js + Firebase Firestore API');
    console.log(`🌐 URL:      http://${env.host === '0.0.0.0' ? '127.0.0.1' : env.host}:${env.port}/api/v1`);
    console.log(`🔥 Database: ${status.driver} (${status.projectId})`);
    console.log(`🔒 CORS:     ${env.corsAllowedOrigins.join(', ')}`);
    console.log('==========================================================');
  });
}

bootstrap().catch((err) => {
  console.error('❌ Failed to start Node.js backend:', err);
  process.exit(1);
});
