import { Router } from 'express';
import { create, list, remove, seats, update, search } from '../controllers/eventController.js';
import { create as createBooking } from '../controllers/bookingController.js';
import { auth } from '../middleware/auth.js';
import { authorize } from '../middleware/authorize.js';

const router = Router();

router.get('/', list);
router.get('/search', search);
router.post('/', auth, authorize('admin'), create);
router.put('/:id', auth, authorize('admin'), update);
router.delete('/:id', auth, authorize('admin'), remove);
router.patch('/:id/add-seats', auth, authorize('admin'), seats);
router.post('/:id/book', auth, createBooking);

export default router;