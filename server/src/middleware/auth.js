import ApiError from '../utils/ApiError.js';
import { verifyToken } from '../utils/jwt.js';

export function auth(req, res, next) {
  const token = req.cookies?.token;
  if (!token) return next(new ApiError(401, 'Authentication required'));
  try {
    const payload = verifyToken(token);
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch (err) {
    next(new ApiError(401, 'Invalid or expired token'));
  }
}