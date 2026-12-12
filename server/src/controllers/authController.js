import { registerUser } from '../services/authService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateRegisterInput } from '../validators/authValidator.js';

/**
 * POST /api/auth/register
 * Controller responsibility: parse request, delegate to service, format response.
 * Business logic lives in authService — this stays thin.
 */
export const register = asyncHandler(async (req, res) => {
  validateRegisterInput(req.body);

  const user = await registerUser(req.body);

  res.status(201).json({
    success: true,
    data: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
});