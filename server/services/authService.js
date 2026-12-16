import { config } from '../config/env.js';
import {
  buildUniqueUsername,
  createUser,
  findUserByEmail,
  findUserByGoogleId,
  findUserById,
  findUserByIdentifier,
  toPublicUser,
  updateUser,
} from '../models/userModel.js';
import {
  createSession,
  revokeAllUserSessions,
  revokeSession,
} from '../models/sessionModel.js';
import {
  createPasswordReset,
  findValidPasswordReset,
  markPasswordResetUsed,
} from '../models/passwordResetModel.js';
import { burnPasswordCheck, hashPassword, verifyPassword } from './passwordService.js';
import { sendPasswordResetEmail } from './mailService.js';
import { unauthorized, forbidden, badRequest, conflict } from '../utils/errors.js';

const GENERIC_LOGIN_ERROR = 'Email/username atau password salah.';

function assertAccountActive(user) {
  if (!user) return;
  if (user.accountStatus === 'suspended') {
    throw forbidden('Akun ini dinonaktifkan. Hubungi administrator CivicTrace.');
  }
  if (user.accountStatus === 'pending') {
    throw forbidden('Akun ini belum diaktifkan. Hubungi administrator CivicTrace.');
  }
}

export function startSession(user, meta) {
  const { token, csrfToken, expiresAt } = createSession({
    userId: user.id,
    userAgent: meta?.userAgent,
    ip: meta?.ip,
  });
  return { token, csrfToken, expiresAt, user: toPublicUser(user) };
}

export async function loginWithPassword({ emailOrUsername, password }, meta) {
  const identifier = String(emailOrUsername || '').trim();
  const user = findUserByIdentifier(identifier);

  if (!user) {
    await burnPasswordCheck(password);
    throw unauthorized(GENERIC_LOGIN_ERROR);
  }

  if (!user.passwordHash) {
    await burnPasswordCheck(password);
    // Google-only account: do not reveal which provider exists.
    throw unauthorized(GENERIC_LOGIN_ERROR);
  }

  const passwordOk = await verifyPassword(user.passwordHash, password);
  if (!passwordOk) {
    throw unauthorized(GENERIC_LOGIN_ERROR);
  }

  assertAccountActive(user);

  return startSession(user, meta);
}

export async function registerWithPassword(
  { name, email, username: requestedUsername, password },
  meta,
) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const existing = findUserByEmail(normalizedEmail);
  if (existing) {
    throw conflict('Email sudah terdaftar. Silakan masuk atau gunakan email lain.');
  }

  const username = requestedUsername
    ? String(requestedUsername).trim()
    : buildUniqueUsername(normalizedEmail.split('@')[0]);

  const user = createUser({
    username,
    name: String(name).trim(),
    email: normalizedEmail,
    passwordHash: await hashPassword(password),
    provider: 'credentials',
    emailVerified: false,
    role: 'user',
    accountStatus: 'active',
  });

  return startSession(user, meta);
}

export async function loginWithGoogleIdentity(identity, meta) {
  const byGoogleId = findUserByGoogleId(identity.googleId);
  if (byGoogleId) {
    assertAccountActive(byGoogleId);
    return { ...startSession(byGoogleId, meta), user: toPublicUser(byGoogleId), created: false, linked: false };
  }

  const byEmail = findUserByEmail(identity.email);

  if (byEmail) {
    if (byEmail.googleId && byEmail.googleId !== identity.googleId) {
      throw conflict(
        'Email ini sudah terhubung ke akun Google lain. Masuk dengan akun Google yang sesuai.',
      );
    }
    assertAccountActive(byEmail);

    // Email ownership is verified by Google, so linking is safe here.
    const linkedUser = updateUser(byEmail.id, {
      googleId: identity.googleId,
      emailVerified: true,
      avatar: byEmail.avatar || identity.avatar,
    });

    return { ...startSession(linkedUser, meta), user: toPublicUser(linkedUser), created: false, linked: true };
  }

  const user = createUser({
    username: buildUniqueUsername(identity.email.split('@')[0]),
    name: identity.name,
    email: identity.email,
    passwordHash: null,
    googleId: identity.googleId,
    avatar: identity.avatar,
    provider: 'google',
    emailVerified: true,
    role: 'user',
    accountStatus: 'active',
  });

  return { ...startSession(user, meta), user: toPublicUser(user), created: true, linked: false };
}

export async function requestPasswordReset({ emailOrUsername }) {
  const identifier = String(emailOrUsername || '').trim();
  const user = findUserByIdentifier(identifier);

  // Always behave the same so the endpoint cannot be used to discover accounts.
  if (!user || user.accountStatus !== 'active') {
    return { requested: true, resetUrl: null };
  }

  const { token } = createPasswordReset(user.id);
  const resetUrl = `${config.frontendUrl}/?reset_token=${encodeURIComponent(token)}`;

  await sendPasswordResetEmail({ to: user.email, name: user.name, resetUrl });

  return {
    requested: true,
    resetUrl: config.exposeDevResetLink ? resetUrl : null,
  };
}

export async function resetPasswordWithToken({ token, password }) {
  const reset = findValidPasswordReset(token);
  if (!reset) {
    throw badRequest('Token reset tidak valid atau sudah kedaluwarsa.', {
      code: 'reset_token_invalid',
    });
  }

  const user = findUserById(reset.userId);
  if (!user) {
    throw badRequest('Token reset tidak valid atau sudah kedaluwarsa.', {
      code: 'reset_token_invalid',
    });
  }

  updateUser(user.id, {
    passwordHash: await hashPassword(password),
    provider: user.googleId ? user.provider : 'credentials',
  });

  markPasswordResetUsed(reset.id);
  // All existing sessions are invalidated after a password change.
  revokeAllUserSessions(user.id);

  return { reset: true };
}

export function currentUser(user) {
  return toPublicUser(user);
}

export function endSession(sessionId) {
  revokeSession(sessionId);
}
