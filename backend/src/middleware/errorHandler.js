// Turns every error into one JSON shape and hides the details of unexpected errors.
const ApiError = require('../errors/ApiError');

function notFound(req, res, next) {
  next(new ApiError(404, 'NOT_FOUND', 'Endpoint not found'));
}

function errorHandler(err, req, res, _next) {
  if (err instanceof ApiError) {
    return res.status(err.status).json({ error: { code: err.code, message: err.message } });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { code: 'INVALID_JSON', message: 'Request body is not valid JSON' } });
  }
  console.error(err);
  return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' } });
}

module.exports = { notFound, errorHandler };
