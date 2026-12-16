import { randomUUID } from 'node:crypto';
import { getDb } from '../db/index.js';
import { config } from '../config/env.js';
import { randomToken, sha256 } from '../utils/crypto.js';
import { findUserById } from './userModel.js';

export function createSession({ userId, userAgent = null, ip = null }) {
  const rawToken = randomToken(32);
  const csrfToken = randomToken(24);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + config.sessionTtlMs).toISOString();

  getDb()
    .prepare(
      `INSERT INTO sessions (id, user_id, token_hash, csrf_token, user_agent, ip, created_at, last_seen_at, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      randomUUID(),
      userId,
      sha256(rawToken),
      csrfToken,
      userAgent,
      ip,
      now.toISOString(),
      now.toISOString(),
      expiresAt,
    );

  return { token: rawToken, csrfToken, expiresAt };
}

export function findSessionByToken(rawToken) {
  if (!rawToken) return null;

  const row = getDb()
    .prepare(
      `SELECT id, user_id AS userId, csrf_token AS csrfToken, expires_at AS expiresAt,
              revoked_at AS revokedAt
       FROM sessions WHERE token_hash = ?`,
    )
    .get(sha256(rawToken));

  if (!row || row.revokedAt) return null;
  if (new Date(row.expiresAt).getTime() <= Date.now()) return null;

  const user = findUserById(row.userId);
  if (!user) return null;

  return { session: row, user };
}

export function touchSession(sessionId) {
  getDb()
    .prepare('UPDATE sessions SET last_seen_at = ? WHERE id = ?')
    .run(new Date().toISOString(), sessionId);
}

export function revokeSession(sessionId) {
  if (!sessionId) return;
  getDb()
    .prepare('UPDATE sessions SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL')
    .run(new Date().toISOString(), sessionId);
}

export function revokeAllUserSessions(userId) {
  getDb()
    .prepare('UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL')
    .run(new Date().toISOString(), userId);
}

export function deleteExpiredSessions() {
  getDb()
    .prepare('DELETE FROM sessions WHERE expires_at <= ? OR revoked_at IS NOT NULL')
    .run(new Date().toISOString());
}
