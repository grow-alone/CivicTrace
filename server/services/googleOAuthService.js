import { config, isGoogleConfigured } from '../config/env.js';
import { OAuth2Client } from 'google-auth-library';
import crypto from 'node:crypto';
import {
  signPayload,
  verifySignedPayload,
  timingSafeEqualString,
} from '../utils/crypto.js';
import { badRequest, serviceUnavailable, unauthorized } from '../utils/errors.js';

const STATE_COOKIE = 'ct_oauth_state';
const STATE_TTL_MS = 10 * 60 * 1000;
const SCOPES = ['openid', 'email', 'profile'];

let client = null;

function getClient() {
  if (!isGoogleConfigured()) {
    throw serviceUnavailable(
      'Login Google belum dikonfigurasi pada server. Atur GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET.',
      { code: 'google_not_configured' },
    );
  }
  if (!client) {
    client = new OAuth2Client({
      clientId: config.google.clientId,
      clientSecret: config.google.clientSecret,
      redirectUri: config.google.callbackUrl,
    });
  }
  return client;
}

export function googleCookieOptions() {
  return {
    httpOnly: true,
    secure: config.isProduction,
    sameSite: 'lax',
    path: '/api/auth',
    maxAge: STATE_TTL_MS,
  };
}

export const googleStateCookie = {
  name: STATE_COOKIE,
  options: googleCookieOptions(),
};

export function clearGoogleStateCookieOptions() {
  const { maxAge, ...options } = googleCookieOptions();
  return options;
}

/**
 * Builds the Google authorization URL and the state cookie value.
 * Uses OAuth 2.0 Authorization Code + PKCE (S256).
 */
export function createGoogleAuthorization() {
  const oauthClient = getClient();

  const state = crypto.randomBytes(24).toString('base64url');
  const codeVerifier = crypto.randomBytes(48).toString('base64url');
  const codeChallenge = crypto
    .createHash('sha256')
    .update(codeVerifier)
    .digest('base64url');

  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.searchParams.set('client_id', config.google.clientId);
  url.searchParams.set('redirect_uri', config.google.callbackUrl);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', SCOPES.join(' '));
  url.searchParams.set('state', state);
  url.searchParams.set('code_challenge', codeChallenge);
  url.searchParams.set('code_challenge_method', 'S256');
  url.searchParams.set('access_type', 'online');
  url.searchParams.set('prompt', 'select_account');
  url.searchParams.set('include_granted_scopes', 'true');

  // Keep the OAuth2Client instance consistent with the redirect URI used above.
  oauthClient.redirectUri = config.google.callbackUrl;

  return {
    url: url.toString(),
    stateCookieValue: signPayload(config.sessionSecret, {
      state,
      codeVerifier,
      issuedAt: Date.now(),
    }),
  };
}

export function readGoogleState(cookieValue) {
  const payload = verifySignedPayload(config.sessionSecret, cookieValue);
  if (!payload) return null;
  if (Date.now() - Number(payload.issuedAt) > STATE_TTL_MS) return null;
  return payload;
}

export function assertStateMatches(expected, received) {
  if (!expected || !received || !timingSafeEqualString(expected, received)) {
    throw badRequest('State OAuth tidak valid atau sudah kedaluwarsa. Ulangi proses masuk.', {
      code: 'oauth_state_invalid',
    });
  }
}

/**
 * Exchanges the authorization code and verifies the returned Google ID token
 * with Google's official library (audience, issuer, expiry, signature).
 */
export async function exchangeCodeAndVerifyIdentity({ code, codeVerifier }) {
  if (!code) {
    throw badRequest('Kode otorisasi Google tidak diterima.', { code: 'oauth_code_missing' });
  }

  const oauthClient = getClient();

  let tokens;
  try {
    const response = await oauthClient.getToken({ code, codeVerifier });
    tokens = response.tokens;
  } catch (error) {
    throw unauthorized(
      `Pertukaran kode Google gagal: ${error?.message || 'tidak diketahui'}`,
    );
  }

  if (!tokens?.id_token) {
    throw unauthorized('Google tidak mengembalikan ID token yang valid.');
  }

  let payload;
  try {
    const ticket = await oauthClient.verifyIdToken({
      idToken: tokens.id_token,
      audience: config.google.clientId,
    });
    payload = ticket.getPayload();
  } catch {
    throw unauthorized('ID token Google tidak valid.');
  }

  if (!payload?.sub || !payload?.email) {
    throw unauthorized('Profil Google tidak memuat identitas yang dibutuhkan.');
  }

  if (payload.iss !== 'https://accounts.google.com' && payload.iss !== 'accounts.google.com') {
    throw unauthorized('Issuer ID token Google tidak dikenal.');
  }

  if (!payload.email_verified) {
    throw unauthorized('Email Google belum terverifikasi. Verifikasi email Google Anda dahulu.');
  }

  // Google tokens are intentionally not stored: the app does not call Google APIs later.
  return {
    googleId: payload.sub,
    email: payload.email.toLowerCase(),
    emailVerified: true,
    name: payload.name || payload.email.split('@')[0],
    avatar: payload.picture || null,
  };
}
