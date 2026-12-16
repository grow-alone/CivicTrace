import { config } from '../config/env.js';
import { buildUniqueUsername, createUser, findUserByEmail, updateUser } from '../models/userModel.js';
import { hashPassword } from '../services/passwordService.js';

const email = (process.env.ADMIN_EMAIL || 'admin@civictrace.id').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || '';
const name = process.env.ADMIN_NAME || 'Administrator CivicTrace';

if (password.length < 8) {
  console.error(
    'ADMIN_PASSWORD wajib diisi minimal 8 karakter. Contoh:\n' +
      '  ADMIN_PASSWORD="GantiPassword123" npm run seed:admin',
  );
  process.exit(1);
}

const existing = findUserByEmail(email);
const passwordHash = await hashPassword(password);

if (existing) {
  updateUser(existing.id, { passwordHash, role: 'admin', accountStatus: 'active', name });
  console.info(`[auth] Akun admin ${email} diperbarui (password diganti).`);
} else {
  createUser({
    username: buildUniqueUsername(email.split('@')[0]),
    name,
    email,
    passwordHash,
    provider: 'credentials',
    emailVerified: true,
    role: 'admin',
    accountStatus: 'active',
  });
  console.info(`[auth] Akun admin ${email} dibuat. Database: ${config.databasePath}`);
}

process.exit(0);
