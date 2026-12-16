import crypto from 'node:crypto';

export function randomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('base64url');
}

export function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function timingSafeEqualString(a = '', b = '') {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function base64url(input) {
  return Buffer.from(input).toString('base64url');
}

export function fromBase64url(input) {
  return Buffer.from(input, 'base64url').toString('utf8');
}

export function hmac(secret, value) {
  return crypto.createHmac('sha256', secret).update(value).digest('base64url');
}

export function signPayload(secret, payload) {
  const body = base64url(JSON.stringify(payload));
  return `${body}.${hmac(secret, body)}`;
}

export function verifySignedPayload(secret, token) {
  if (typeof token !== 'string') return null;
  const separator = token.lastIndexOf('.');
  if (separator <= 0) return null;
  const body = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  if (!timingSafeEqualString(hmac(secret, body), signature)) return null;
  try {
    return JSON.parse(fromBase64url(body));
  } catch {
    return null;
  }
}

export function addMs(date, ms) {
  return new Date(date.getTime() + ms).toISOString();
}
