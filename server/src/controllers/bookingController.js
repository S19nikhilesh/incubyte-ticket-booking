import { asyncHandler } from '../utils/asyncHandler.js';
import { createBooking } from '../services/bookingService.js';
import { validateCreateBookingInput } from '../validators/bookingValidator.js';

export const create = asyncHandler(async (req, res) => {
  validateCreateBookingInput(req.body);

  const booking = await createBooking({
    userId: req.user.id,
    eventId: req.body.eventId,
    quantity: req.body.quantity,
  });

  res.status(201).json({ success: true, data: booking });
});