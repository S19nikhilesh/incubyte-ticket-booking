/**
 * Custom error class for operational (expected) errors.
 * Distinguishes errors we throw intentionally (validation, auth, business rules)
 * from unexpected programming errors. The global error handler uses isOperational
 * to decide whether to expose the message to the client.
 */
class ApiError extends Error {
    constructor(statusCode, message) {
      super(message);
      this.statusCode = statusCode;
      this.isOperational = true;
  
      // Clean up the stack trace so it points to where the error was created,
      // not to the ApiError constructor itself.
      Error.captureStackTrace(this, this.constructor);
    }
  }
  
export default ApiError;