import { config } from '../config/env.js';
import { findSessionByToken, touchSession } from '../models/sessionModel.js';
import { timingSafeEqualString } from '../utils/crypto.js';
import { forbidden, unauthorized } from '../utils/errors.js';

export function sessionCookieOptions(maxAge) {
  return {
    httpOnly: true,
    secure: config.isProduction,
    sameSite: 'lax',
    path: '/',
    ...(maxAge ? { maxAge } : {}),
  };
}

export function clearSessionCookieOptions() {
  const { maxAge, ...rest } = sessionCookieOptions();
  return rest;
}

export function readSession(req) {
  const cookieName = config.sessionCookieName;
  const raw = req.cookies?.[cookieName];
  return raw ? findSessionByToken(raw) : null;
}

export function requireAuth(req, res, next) {
  const found = readSession(req);
  if (!found) {
    res.clearCookie(config.sessionCookieName, clearSessionCookieOptions());
    return next(unauthorized());
  }

  if (found.user.accountStatus !== 'active') {
    return next(forbidden('Akun ini tidak aktif.'));
  }

  req.user = found.user;
  req.session = found.session;
  touchSession(found.session.id);
  return next();
}

export function requireCsrf(req, res, next) {
  if (!req.session) return next(unauthorized());

  const header = req.get('x-csrf-token') || req.body?._csrf || '';
  if (!timingSafeEqualString(header, req.session.csrfToken)) {
    return next(forbidden('Token CSRF tidak valid. Muat ulang halaman lalu coba lagi.'));
  }
  return next();
}
