// Checks the login token (401) and the role of the user (403).
const ApiError = require('../errors/ApiError');
const { authService } = require('../container');

function authenticate(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new ApiError(401, 'UNAUTHORIZED', 'Please log in');
  req.user = authService.verifyToken(token);
  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new ApiError(403, 'FORBIDDEN', 'You are not allowed to do this');
    }
    next();
  };
}

module.exports = { authenticate, requireRole };
