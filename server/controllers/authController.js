import { config, isGoogleConfigured } from '../config/env.js';
import {
  assertStateMatches,
  clearGoogleStateCookieOptions,
  createGoogleAuthorization,
  exchangeCodeAndVerifyIdentity,
  readGoogleState,
  googleStateCookie,
} from '../services/googleOAuthService.js';
import {
  currentUser,
  endSession,
  loginWithGoogleIdentity,
  loginWithPassword,
  registerWithPassword,
  requestPasswordReset,
  resetPasswordWithToken,
  startSession,
} from '../services/authService.js';
import {
  clearSessionCookieOptions,
  sessionCookieOptions,
} from '../middleware/authenticate.js';
import { badRequest, serviceUnavailable } from '../utils/errors.js';

function setSessionCookie(res, session) {
  res.cookie(config.sessionCookieName, session.token, sessionCookieOptions(config.sessionTtlMs));
}

function clearSessionCookie(res) {
  res.clearCookie(config.sessionCookieName, clearSessionCookieOptions());
}

function clientMeta(req) {
  return { userAgent: req.get('user-agent') || null, ip: req.ip || null };
}

function sessionResponse(res, session, extra = {}) {
  setSessionCookie(res, session);
  return res.status(200).json({
    user: session.user,
    csrfToken: session.csrfToken,
    expiresAt: session.expiresAt,
    ...extra,
  });
}

export async function getConfig(req, res) {
  return res.status(200).json({
    googleEnabled: isGoogleConfigured(),
    sessionCookieName: config.sessionCookieName,
    passwordMinLength: 8,
  });
}

export async function login(req, res) {
  const { email_or_username: emailOrUsername, password } = req.validated;
  const session = await loginWithPassword({ emailOrUsername, password }, clientMeta(req));
  return sessionResponse(res, session);
}

export async function register(req, res) {
  const { name, email, username, password } = req.validated;
  const session = await registerWithPassword(
    { name, email, username, password },
    clientMeta(req),
  );
  return sessionResponse(res, session, { created: true });
}

export async function logout(req, res) {
  endSession(req.session.id);
  clearSessionCookie(res);
  return res.status(200).json({ loggedOut: true });
}

export function me(req, res) {
  return res.status(200).json({
    user: currentUser(req.user),
    csrfToken: req.session.csrfToken,
    expiresAt: req.session.expiresAt,
  });
}

export function startGoogleLogin(req, res) {
  const { url, stateCookieValue } = createGoogleAuthorization();
  res.cookie(
    googleStateCookie.name,
    stateCookieValue,
    googleStateCookie.options,
  );
  return res.redirect(302, url);
}

function redirectWithError(res, code, message) {
  const target = new URL(config.frontendUrl);
  target.searchParams.set('auth_error', code);
  if (message) target.searchParams.set('auth_error_message', message);
  return res.redirect(302, target.toString());
}

export async function googleCallback(req, res) {
  res.clearCookie(googleStateCookie.name, clearGoogleStateCookieOptions());

  if (req.query.error) {
    return redirectWithError(res, 'google_denied', 'Masuk dengan Google dibatalkan.');
  }

  try {
    const pending = readGoogleState(req.cookies?.[googleStateCookie.name]);
    if (!pending) {
      throw badRequest('Sesi login Google kedaluwarsa. Silakan ulangi proses masuk.', {
        code: 'oauth_state_expired',
      });
    }
    assertStateMatches(pending.state, String(req.query.state || ''));

    const identity = await exchangeCodeAndVerifyIdentity({
      code: String(req.query.code || ''),
      codeVerifier: pending.codeVerifier,
    });

    const result = await loginWithGoogleIdentity(identity, clientMeta(req));
    setSessionCookie(res, { token: result.token });

    const target = new URL(config.frontendUrl);
    target.searchParams.set('auth', 'success');
    if (result.created) target.searchParams.set('auth_new', '1');
    return res.redirect(302, target.toString());
  } catch (error) {
    if (!config.isTest) {
      console.warn('[auth] Callback Google gagal:', error?.message);
    }
    const code = error?.details?.code || error?.code || 'google_login_failed';
    return redirectWithError(res, code, error?.message || 'Login Google gagal.');
  }
}

export async function forgotPassword(req, res) {
  const { email_or_username: emailOrUsername } = req.validated;
  const result = await requestPasswordReset({ emailOrUsername });

  return res.status(200).json({
    message:
      'Jika akun dengan data tersebut terdaftar, tautan reset password sudah dibuat.',
    ...(result.resetUrl ? { devResetUrl: result.resetUrl } : {}),
  });
}

export async function resetPassword(req, res) {
  const { token, password } = req.validated;
  await resetPasswordWithToken({ token, password });
  clearSessionCookie(res);
  return res.status(200).json({
    message: 'Password berhasil diubah. Silakan masuk dengan password baru.',
  });
}

export function googleStatus(req, res) {
  if (!isGoogleConfigured()) {
    throw serviceUnavailable('Login Google belum dikonfigurasi pada server.', {
      code: 'google_not_configured',
    });
  }
  return res.status(200).json({ enabled: true });
}

// Re-exported for tests that need to mint a session directly.
export { startSession };
