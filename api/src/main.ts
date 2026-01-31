import { Application } from '@platform/application/application';

const app = Application.getInstance();

async function main() {
  await app.bootstrap();

  process.on('SIGTERM', () => app.shutdown('SIGTERM'));
  process.on('SIGINT', () => app.shutdown('SIGINT'));

  process.on('uncaughtException', async (error) => {
    console.error('Uncaught exception:', error);
    await app.shutdown('uncaughtException');
  });

  process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled rejection at:', promise, 'reason:', reason);
  });
}

main().catch((error) => {
  console.error('Failed to start application:', error);
  process.exit(1);
});
