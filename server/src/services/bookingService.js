import Booking from '../models/Booking.js';
import Event from '../models/Event.js';
import ApiError from '../utils/ApiError.js';

/**
 * Create a booking with full validation and concurrency safety.
 *
 * Seat protection strategy:
 *   1. Validate quantity (integer, >= 1) — pure check, no DB.
 *   2. Load event to verify it exists and hasn't started yet.
 *   3. Atomically decrement seats with findOneAndUpdate + $gte guard.
 *      This prevents overselling even if two requests hit simultaneously:
 *      MongoDB guarantees only one update matches the condition.
 *   4. If booking insert fails after seat decrement, roll back the seat
 *      increment (compensating transaction).
 */
export async function createBooking({ userId, eventId, quantity }) {
  // Rule 2: quantity must be an integer >= 1
  if (
    quantity === undefined ||
    quantity === null ||
    !Number.isInteger(quantity) ||
    quantity < 1
  ) {
    throw new ApiError(400, 'Ticket quantity must be a whole number of at least 1');
  }

  const event = await Event.findById(eventId);
  if (!event) {
    throw new ApiError(404, 'Event not found');
  }

  // Rule 3: cannot book past events
  if (new Date(event.dateTime) <= new Date()) {
    throw new ApiError(400, 'Cannot book tickets for a past event');
  }

  // Rule 2 + concurrency: atomic seat reservation
  const updated = await Event.findOneAndUpdate(
    { _id: eventId, availableSeats: { $gte: quantity } },
    { $inc: { availableSeats: -quantity } },
    { new: true }
  );

  if (!updated) {
    throw new ApiError(409, 'Not enough seats available');
  }

  // Rule 4: snapshot price, compute total
  const ticketPriceAtBooking = event.ticketPrice;
  const totalPrice = ticketPriceAtBooking * quantity;

  try {
    const booking = await Booking.create({
      userId,
      eventId,
      numberOfTickets: quantity,
      ticketPriceAtBooking,
      totalPrice,
    });
    return booking;
  } catch (err) {
    // Compensating rollback: seat decrement succeeded but booking failed
    await Event.findByIdAndUpdate(eventId, { $inc: { availableSeats: quantity } });
    throw err;
  }
}