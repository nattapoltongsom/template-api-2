import http from 'http';
import { createApp } from '..';
import { ReadinessProbeDependency } from '../api/controllers/router-interface';
import Container, { ProviderName } from '../api/di/container';

const SHUTDOWN_TIMEOUT_MS = 10000;

const bootstrap = async (): Promise<void> => {
  try {
    const container = await Container.initialize();
    const app = await createApp(container);
    const port = Number(process.env.PORT || 3000);
    const server = http.createServer(app);

    server.on('listening', () => {
      console.log(`Starting at http://localhost:${port}`);
    });
    server.on('error', (error: Error) => {
      console.error(`${error.message}`);
    });

    const shutdown = (signal: string) => {
      console.log(`Received ${signal}, shutting down gracefully...`);
      const forceTimer = setTimeout(() => {
        console.error('Forced shutdown after timeout');
        process.exit(1);
      }, SHUTDOWN_TIMEOUT_MS);
      forceTimer.unref();

      server.close(async () => {
        try {
          const db = container.getInstance<ReadinessProbeDependency>(ProviderName.POSTGRES_POOL);
          await db.close();
          process.exit(0);
        } catch (err) {
          console.error(`Error closing database pool: ${(err as Error).message}`);
          process.exit(1);
        }
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    server.listen(port);
  } catch (error) {
    console.error(`Failed to initialize application: ${(error as Error).message}`);
    process.exit(1);
  }
};

void bootstrap();
