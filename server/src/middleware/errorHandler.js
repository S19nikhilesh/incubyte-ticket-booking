import ApiError from '../utils/ApiError.js';

/**
 * Global Express error handler.
 *
 * Any error passed to next(err) — or thrown inside an async route wrapped in
 * asyncHandler — lands here. We distinguish two cases:
 *
 *   1. Operational (expected) errors: ApiError instances carry a statusCode
 *      and a safe message. We trust them and send them to the client.
 *   2. Unexpected errors: programming bugs, DB failures, unhandled promise
 *      rejections, etc. We log them, but never leak internals to the client.
 *      A generic 500 response protects both the user and the system.
 */
export const errorHandler = (err, req, res, next) => {
  if (err instanceof ApiError && err.isOperational) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  }

  // Unexpected error — log it server-side, hide details from client.
  // In production this would go to a structured logger (pino/winston).
  console.error('[UNEXPECTED ERROR]', err);

  return res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
};