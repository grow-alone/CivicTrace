export class AppError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const badRequest = (message, details) =>
  new AppError(400, 'bad_request', message, details);

export const unauthorized = (message = 'Sesi tidak valid. Silakan masuk kembali.') =>
  new AppError(401, 'unauthorized', message);

export const forbidden = (message = 'Anda tidak memiliki akses ke sumber daya ini.') =>
  new AppError(403, 'forbidden', message);

export const notFound = (message = 'Sumber daya tidak ditemukan.') =>
  new AppError(404, 'not_found', message);

export const tooManyRequests = (
  message = 'Terlalu banyak percobaan. Silakan coba lagi nanti.',
) => new AppError(429, 'too_many_requests', message);

export const unprocessable = (message, details) =>
  new AppError(422, 'validation_error', message, details);

export const serviceUnavailable = (message, details) =>
  new AppError(503, 'service_unavailable', message, details);

export const conflict = (message) => new AppError(409, 'conflict', message);
