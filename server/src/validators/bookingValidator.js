import ApiError from '../utils/ApiError.js';

export function validateCreateBookingInput({ eventId, quantity } = {}) {
  if (!eventId || typeof eventId !== 'string') {
    throw new ApiError(400, 'eventId is required');
  }

  if (
    quantity === undefined ||
    quantity === null ||
    !Number.isInteger(quantity) ||
    quantity < 1
  ) {
    throw new ApiError(400, 'Ticket quantity must be a whole number of at least 1');
  }
}