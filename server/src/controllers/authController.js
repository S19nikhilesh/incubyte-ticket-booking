import { registerUser, loginUser } from '../services/authService.js';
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


/**
 * POST /api/auth/login
 * Sets JWT in an HTTP-only cookie — safer than localStorage against XSS.
 */
export const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
  
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }
  
    const { user, token } = await loginUser({ email, password });
  
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
  
    res.status(200).json({
      success: true,
      data: { user: { id: user._id, name: user.name, email: user.email, role: user.role } },
    });
});

export const me = asyncHandler(async (req, res) => {
    const User = (await import('../models/User.js')).default;
    const user = await User.findById(req.user.id).select('-passwordHash');
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({ success: true, data: { user } });
});
  
export const logout = asyncHandler(async (req, res) => {
    res.clearCookie('token');
    res.status(200).json({ success: true, message: 'Logged out' });
});