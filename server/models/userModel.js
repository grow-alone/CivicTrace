import { randomUUID } from 'node:crypto';
import { getDb } from '../db/index.js';

const USER_COLUMNS = `id, username, name, email, password_hash AS passwordHash, google_id AS googleId,
  avatar, provider, email_verified AS emailVerified, role, account_status AS accountStatus,
  created_at AS createdAt, updated_at AS updatedAt`;

function mapUser(row) {
  if (!row) return null;
  return {
    ...row,
    emailVerified: Boolean(row.emailVerified),
  };
}

export function findUserById(id) {
  return mapUser(getDb().prepare(`SELECT ${USER_COLUMNS} FROM users WHERE id = ?`).get(id));
}

export function findUserByIdentifier(identifier) {
  return mapUser(
    getDb()
      .prepare(
        `SELECT ${USER_COLUMNS} FROM users WHERE email = ? COLLATE NOCASE OR username = ? COLLATE NOCASE LIMIT 1`,
      )
      .get(identifier, identifier),
  );
}

export function findUserByEmail(email) {
  return mapUser(
    getDb().prepare(`SELECT ${USER_COLUMNS} FROM users WHERE email = ? COLLATE NOCASE`).get(email),
  );
}

export function findUserByGoogleId(googleId) {
  return mapUser(
    getDb().prepare(`SELECT ${USER_COLUMNS} FROM users WHERE google_id = ?`).get(googleId),
  );
}

function usernameExists(username) {
  return Boolean(
    getDb()
      .prepare('SELECT 1 AS found FROM users WHERE username = ? COLLATE NOCASE')
      .get(username),
  );
}

export function buildUniqueUsername(base) {
  const clean = base
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '')
    .replace(/^[._-]+|[._-]+$/g, '')
    .slice(0, 24) || 'pengguna';

  if (!usernameExists(clean)) return clean;

  for (let attempt = 0; attempt < 25; attempt += 1) {
    const suffix = attempt === 0 ? Math.floor(Math.random() * 900 + 100) : attempt + 1;
    const candidate = `${clean.slice(0, 24)}${suffix}`;
    if (!usernameExists(candidate)) return candidate;
  }

  return `${clean.slice(0, 12)}${Date.now().toString(36)}`;
}

export function createUser({
  username,
  name,
  email,
  passwordHash = null,
  googleId = null,
  avatar = null,
  provider = 'credentials',
  emailVerified = false,
  role = 'user',
  accountStatus = 'active',
}) {
  const now = new Date().toISOString();
  const id = randomUUID();

  getDb()
    .prepare(
      `INSERT INTO users (id, username, name, email, password_hash, google_id, avatar, provider,
        email_verified, role, account_status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      id,
      username,
      name,
      email,
      passwordHash,
      googleId,
      avatar,
      provider,
      emailVerified ? 1 : 0,
      role,
      accountStatus,
      now,
      now,
    );

  return findUserById(id);
}

export function updateUser(id, fields) {
  const allowed = {
    name: 'name',
    username: 'username',
    email: 'email',
    passwordHash: 'password_hash',
    googleId: 'google_id',
    avatar: 'avatar',
    provider: 'provider',
    emailVerified: 'email_verified',
    role: 'role',
    accountStatus: 'account_status',
  };

  const sets = [];
  const values = [];

  for (const [key, column] of Object.entries(allowed)) {
    if (!(key in fields) || fields[key] === undefined) continue;
    sets.push(`${column} = ?`);
    values.push(key === 'emailVerified' ? (fields[key] ? 1 : 0) : fields[key]);
  }

  if (!sets.length) return findUserById(id);

  sets.push('updated_at = ?');
  values.push(new Date().toISOString(), id);

  getDb().prepare(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`).run(...values);
  return findUserById(id);
}

export function toPublicUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    email: user.email,
    identifier: user.email,
    avatar: user.avatar,
    avatarUrl: user.avatar || '',
    googleId: user.googleId || null,
    provider: user.provider,
    emailVerified: user.emailVerified,
    role: user.role,
    accountStatus: user.accountStatus,
    createdAt: user.createdAt,
  };
}
