/**
 * Wraps an async route handler so that any rejected promise is forwarded
 * to Express's error middleware. Without this, unhandled async errors
 * crash the process or hang the request.
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};