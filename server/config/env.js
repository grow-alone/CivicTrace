import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import dotenv from 'dotenv';

const here = path.dirname(fileURLToPath(import.meta.url));
export const SERVER_ROOT = path.resolve(here, '..');
export const PROJECT_ROOT = path.resolve(SERVER_ROOT, '..');

// Load server/.env first, then the project root .env (values already set win).
dotenv.config({ path: path.join(SERVER_ROOT, '.env') });
dotenv.config({ path: path.join(PROJECT_ROOT, '.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';
const isTest = nodeEnv === 'test';

function num(value, fallback) {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function trim(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function parseOrigins(value, fallback) {
  const list = trim(value)
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
  return list.length ? list : [fallback];
}

function resolveSessionSecret() {
  const secret = trim(process.env.SESSION_SECRET);
  if (secret.length >= 32) return secret;
  if (isProduction) {
    throw new Error(
      'SESSION_SECRET wajib diisi minimal 32 karakter saat NODE_ENV=production.',
    );
  }
  // Development / test only: random per boot, never valid across restarts.
  const generated = crypto.randomBytes(32).toString('hex');
  if (!isTest) {
    console.warn(
      '[auth] SESSION_SECRET belum diatur. Memakai secret acak sementara (sesi hilang saat server restart).',
    );
  }
  return generated;
}

function resolveDatabasePath(databaseUrl) {
  const raw = trim(databaseUrl) || path.join(SERVER_ROOT, 'data', 'civictrace.sqlite');
  if (/^(postgres|postgresql|mysql):\/\//i.test(raw)) {
    throw new Error(
      'DATABASE_URL hanya mendukung SQLite pada build ini (contoh: file:./server/data/civictrace.sqlite). ' +
        'Untuk PostgreSQL dibutuhkan driver tambahan.',
    );
  }
  const withoutScheme = raw.replace(/^file:/, '');
  const resolved = path.isAbsolute(withoutScheme)
    ? withoutScheme
    : path.resolve(PROJECT_ROOT, withoutScheme);
  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  return resolved;
}

const frontendUrl = trim(process.env.FRONTEND_URL) || 'http://localhost:5173';
const backendUrl = trim(process.env.BACKEND_URL) || 'http://localhost:4000';

export const config = {
  nodeEnv,
  isProduction,
  isTest,
  port: num(process.env.PORT, 4000),
  frontendUrl,
  frontendOrigins: parseOrigins(process.env.FRONTEND_URL, frontendUrl),
  backendUrl,
  databasePath: resolveDatabasePath(process.env.DATABASE_URL),
  sessionSecret: resolveSessionSecret(),
  sessionTtlMs: num(process.env.SESSION_TTL_DAYS, 7) * 24 * 60 * 60 * 1000,
  sessionCookieName: trim(process.env.SESSION_COOKIE_NAME) || 'ct_session',
  google: {
    clientId: trim(process.env.GOOGLE_CLIENT_ID),
    clientSecret: trim(process.env.GOOGLE_CLIENT_SECRET),
    callbackUrl:
      trim(process.env.GOOGLE_CALLBACK_URL) || `${backendUrl}/api/auth/google/callback`,
  },
  passwordResetTtlMinutes: num(process.env.PASSWORD_RESET_TTL_MINUTES, 30),
  // Only for local testing; never true in production.
  exposeDevResetLink:
    !isProduction && trim(process.env.EXPOSE_DEV_RESET_LINK) !== 'false',
  logLevel: trim(process.env.LOG_LEVEL) || (isTest ? 'silent' : 'info'),
};

export function isGoogleConfigured() {
  return Boolean(config.google.clientId && config.google.clientSecret);
}
