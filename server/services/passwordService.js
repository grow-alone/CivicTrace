import { hash, verify, Algorithm } from '@node-rs/argon2';

const ARGON2_OPTIONS = {
  algorithm: Algorithm.Argon2id,
  memoryCost: 19456, // 19 MiB
  timeCost: 2,
  parallelism: 1,
};

export function hashPassword(password) {
  return hash(password, ARGON2_OPTIONS);
}

export async function verifyPassword(passwordHash, password) {
  if (!passwordHash) return false;
  try {
    return await verify(passwordHash, password, { algorithm: Algorithm.Argon2id });
  } catch {
    return false;
  }
}

// Constant-time-ish dummy hash so unknown accounts take similar time to reject.
const DUMMY_HASH_PROMISE = hashPassword('civictrace-dummy-password-value');

export async function burnPasswordCheck(password) {
  try {
    const dummyHash = await DUMMY_HASH_PROMISE;
    await verifyPassword(dummyHash, password);
  } catch {
    // ignore
  }
}
