import { Router } from 'express';
import { create } from '../controllers/bookingController.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.post('/', auth, create);

export default router;