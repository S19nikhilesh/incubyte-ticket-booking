import Event from '../models/Event.js';
import ApiError from '../utils/ApiError.js';

export async function createEvent(data) {
  if (data.dateTime && new Date(data.dateTime) <= new Date()) {
    throw new ApiError(400, 'Event date must be in the future');
  }

  try {
    const event = await Event.create(data);
    return event;
  } catch (err) {
    if (err.code === 11000) {
      throw new ApiError(409, 'Event code already exists');
    }
    throw err;
  }
}

export async function updateEvent(id, updates) {
  if (updates.dateTime && new Date(updates.dateTime) <= new Date()) {
    throw new ApiError(400, 'Event date must be in the future');
  }

  try {
    const event = await Event.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!event) {
      throw new ApiError(404, 'Event not found');
    }

    return event;
  } catch (err) {
    if (err.code === 11000) {
      throw new ApiError(409, 'Event code already exists');
    }
    throw err;
  }
}