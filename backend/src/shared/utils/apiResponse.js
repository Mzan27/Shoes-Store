export function sendSuccess(res, data = null, message = 'OK', status = 200, extra = {}) {
  return res.status(status).json({
    success: true,
    message,
    data,
    ...extra,
  });
}

export function sendCreated(res, data = null, message = 'Created successfully', extra = {}) {
  return sendSuccess(res, data, message, 201, extra);
}

export function sendError(res, message = 'An error occurred', status = 400, errors = null, extra = {}) {
  const payload = {
    success: false,
    message,
    ...extra,
  };
  if (errors !== null) {
    payload.errors = errors;
  }
  return res.status(status).json(payload);
}

export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
