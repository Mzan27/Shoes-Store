import { sendError } from '../utils/apiResponse.js';

export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = {};
      for (const issue of result.error.issues) {
        const key = issue.path.join('.') || 'body';
        errors[key] = issue.message;
      }
      return sendError(res, 'ទិន្នន័យមិនត្រឹមត្រូវ (Validation failed)', 422, errors);
    }
    req.validated = result.data;
    return next();
  };
}

export function notFoundHandler(req, res) {
  return sendError(res, `API endpoint not found: ${req.method} ${req.originalUrl}`, 404);
}

export function errorHandler(err, _req, res, _next) {
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal server error';
  if (status >= 500) {
    console.error('[API Error]', err);
  }
  return sendError(res, message, status);
}
