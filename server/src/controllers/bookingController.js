import { asyncHandler } from '../utils/asyncHandler.js';
import { createBooking , getUserBookings, cancelBooking} from '../services/bookingService.js';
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

export const my = asyncHandler(async (req, res) => {
  const bookings = await getUserBookings(req.user.id);
  res.status(200).json({ success: true, data: bookings });
});

export const cancel = asyncHandler(async (req, res) => {
  const booking = await cancelBooking({
    bookingId: req.params.id,
    userId: req.user.id,
  });
  res.status(200).json({ success: true, data: booking });
});