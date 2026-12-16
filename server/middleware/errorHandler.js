import { AppError } from '../utils/errors.js';
import { config } from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    error: { code: 'not_found', message: 'Endpoint tidak ditemukan.' },
  });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(error, req, res, next) {
  if (error instanceof AppError) {
    const payload = { code: error.code, message: error.message };
    if (error.details) payload.details = error.details;
    return res.status(error.status).json({ error: payload });
  }

  if (!config.isTest) {
    console.error('[auth] Kesalahan tak terduga:', error?.message);
  }

  return res.status(500).json({
    error: {
      code: 'internal_error',
      message: 'Terjadi kesalahan pada server. Silakan coba lagi.',
    },
  });
}
