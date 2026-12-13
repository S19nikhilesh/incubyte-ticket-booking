import { Router } from 'express';
import { create, list } from '../controllers/eventController.js';
import { auth } from '../middleware/auth.js';
import { authorize } from '../middleware/authorize.js';

const router = Router();

router.get('/', list);
router.post('/', auth, authorize('admin'), create);

export default router;