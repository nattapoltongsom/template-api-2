import http from 'http';
import { createApp } from '..';

const bootstrap = async (): Promise<void> => {
  try {
    const app = await createApp();
    const port = Number(process.env.PORT || 3000);
    const server = http.createServer(app);

    server.on('listening', () => {
      console.log(`Starting at http://localhost:${port}`);
    });
    server.on('error', (error: Error) => {
      console.error(`${error.message}`);
    });

    server.listen(port);
  } catch (error) {
    console.error(`Failed to initialize application: ${(error as Error).message}`);
    process.exit(1);
  }
};

void bootstrap();
