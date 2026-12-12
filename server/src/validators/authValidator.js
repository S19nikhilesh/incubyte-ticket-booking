import ApiError from '../utils/ApiError.js';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export function validateRegisterInput({ name, email, password } = {}) {
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    errors.push('Name is required');
  }

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email)) {
    errors.push('Valid email is required');
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    errors.push('Password must be at least 6 characters');
  }

  if (errors.length > 0) {
    throw new ApiError(400, errors.join(', '));
  }
}