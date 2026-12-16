import { createApp } from './app.js';
import { config } from './config/env.js';
import { getDb } from './db/index.js';
import { deleteExpiredSessions } from './models/sessionModel.js';

const app = createApp();

// Open the database and run migrations at boot so failures are reported early.
getDb();
deleteExpiredSessions();

const server = app.listen(config.port, () => {
  console.info(`[auth] CivicTrace auth backend berjalan di ${config.backendUrl}`);
  console.info(`[auth] CORS origin diizinkan: ${config.frontendOrigins.join(', ')}`);
  if (!config.isProduction) {
    console.info(`[auth] Database SQLite: ${config.databasePath}`);
  }
});

function shutdown(signal) {
  console.info(`[auth] Menerima ${signal}, menutup server.`);
  server.close(() => process.exit(0));
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
