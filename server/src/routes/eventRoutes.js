import { Router } from 'express';
import { create, list, remove, seats,update } from '../controllers/eventController.js';
import { auth } from '../middleware/auth.js';
import { authorize } from '../middleware/authorize.js';

const router = Router();

router.get('/', list);
router.post('/', auth, authorize('admin'), create);
router.delete('/:id', auth, authorize('admin'), remove);
router.patch('/:id/seats', auth, authorize('admin'), seats);
router.put('/:id', auth, authorize('admin'), update);

export default router;