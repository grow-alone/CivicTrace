import { rateLimit } from 'express-rate-limit';

function handler(req, res) {
  res.status(429).json({
    error: {
      code: 'too_many_requests',
      message: 'Terlalu banyak percobaan. Tunggu beberapa saat lalu coba lagi.',
    },
  });
}

const base = {
  standardHeaders: true,
  legacyHeaders: false,
  handler,
};

export const loginLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: 10,
});

export const registerLimiter = rateLimit({
  ...base,
  windowMs: 60 * 60 * 1000,
  limit: 20,
});

export const passwordResetLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: 10,
});

export const googleLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: 30,
});

export const generalLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: 600,
});
