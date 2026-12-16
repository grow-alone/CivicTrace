import { unprocessable } from '../utils/errors.js';

export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      const fields = {};
      for (const issue of result.error.issues) {
        const key = issue.path.join('.') || '_';
        if (!fields[key]) fields[key] = issue.message;
      }
      return next(unprocessable('Data yang dikirim tidak valid.', { fields }));
    }
    req.validated = result.data;
    return next();
  };
}
