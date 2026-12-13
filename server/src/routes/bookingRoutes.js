import { Router } from 'express';
import { create, my, cancel } from '../controllers/bookingController.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.post('/', auth, create);
router.get('/my', auth, my);
router.patch('/:id/cancel', auth, cancel);

export default router;