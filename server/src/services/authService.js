import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { signToken } from '../utils/jwt.js';

const SALT_ROUNDS = 10;
const MIN_PASSWORD_LENGTH = 6;

export async function registerUser({ name, email, password }) {
  if (!password || password.length < MIN_PASSWORD_LENGTH) {
    throw new ApiError(400, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  try {
    const user = await User.create({ name, email, passwordHash });
    return user;
  } catch (err) {
    if (err.code === 11000) {
      throw new ApiError(409, 'Email already registered');
    }
    throw err;
  }
}


/**
 * Authenticate user and return a signed JWT.
 * Note: we return the SAME 401 error for unknown email and wrong password
 * — this prevents user enumeration attacks.
 */
export async function loginUser({ email, password }) {
    const user = await User.findOne({ email });
  
    if (!user) {
      throw new ApiError(401, 'Invalid credentials');
    }
  
    const isMatch = await bcrypt.compare(password, user.passwordHash);
  
    if (!isMatch) {
      throw new ApiError(401, 'Invalid credentials');
    }
  
    const token = signToken(user);
    return { user, token };
}