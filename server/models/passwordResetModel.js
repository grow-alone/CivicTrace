import { randomUUID } from 'node:crypto';
import { getDb } from '../db/index.js';
import { config } from '../config/env.js';
import { randomToken, sha256 } from '../utils/crypto.js';

export function createPasswordReset(userId) {
  const rawToken = randomToken(32);
  const now = new Date();
  const expiresAt = new Date(
    now.getTime() + config.passwordResetTtlMinutes * 60 * 1000,
  ).toISOString();

  // One active reset token per user.
  getDb()
    .prepare('UPDATE password_resets SET used_at = ? WHERE user_id = ? AND used_at IS NULL')
    .run(now.toISOString(), userId);

  getDb()
    .prepare(
      `INSERT INTO password_resets (id, user_id, token_hash, expires_at, used_at, created_at)
       VALUES (?, ?, ?, ?, NULL, ?)`,
    )
    .run(randomUUID(), userId, sha256(rawToken), expiresAt, now.toISOString());

  return { token: rawToken, expiresAt };
}

export function findValidPasswordReset(rawToken) {
  if (!rawToken) return null;

  const row = getDb()
    .prepare(
      `SELECT id, user_id AS userId, expires_at AS expiresAt, used_at AS usedAt
       FROM password_resets WHERE token_hash = ?`,
    )
    .get(sha256(rawToken));

  if (!row || row.usedAt) return null;
  if (new Date(row.expiresAt).getTime() <= Date.now()) return null;

  return row;
}

export function markPasswordResetUsed(resetId) {
  getDb()
    .prepare('UPDATE password_resets SET used_at = ? WHERE id = ?')
    .run(new Date().toISOString(), resetId);
}
