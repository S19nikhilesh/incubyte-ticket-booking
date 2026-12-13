import { Router } from 'express';
import { my, cancel } from '../controllers/bookingController.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.get('/me', auth, my); // Changed from /my to /me
router.post('/:id/cancel', auth, cancel); // Changed from PATCH to POST

export default router;