/**
 * Wraps an async route handler so that any thrown error is forwarded to next().
 * @param {Function} fn - Async express route handler
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export default asyncHandler;
