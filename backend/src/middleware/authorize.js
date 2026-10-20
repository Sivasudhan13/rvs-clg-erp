import ApiError from '../utils/ApiError.js';

/**
 * Authorization middleware factory.
 * @param {...string} roles - Allowed roles
 * @returns {Function} Express middleware
 */
const authorize = (...roles) => (req, _res, next) => {
  if (!req.user) {
    return next(ApiError.unauthorized('Authentication required'));
  }

  if (!roles.includes(req.user.role)) {
    return next(
      ApiError.forbidden(
        `Access denied. Required role: ${roles.join(' or ')}. Your role: ${req.user.role}`
      )
    );
  }

  next();
};

export default authorize;
