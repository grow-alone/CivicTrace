import { getDb, closeDb } from '../db/index.js';
import { config } from '../config/env.js';

getDb();
console.info(`[auth] Migrasi selesai. Database: ${config.databasePath}`);
closeDb();
