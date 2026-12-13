import Event from '../models/Event.js';
import ApiError from '../utils/ApiError.js';

export async function createEvent(data) {
    // Normalize eventCode to uppercase BEFORE any DB call.
    // The schema's uppercase: true only applies on save, but the duplicate
    // check and unique index rely on consistent casing. Normalizing here
    // guarantees the check is reliable regardless of index timing.
    const normalized = {
      ...data,
      eventCode: data.eventCode ? data.eventCode.toUpperCase() : data.eventCode,
    };
  
    if (normalized.dateTime && new Date(normalized.dateTime) <= new Date()) {
      throw new ApiError(400, 'Event date must be in the future');
    }
  
    try {
      const event = await Event.create(normalized);
      return event;
    } catch (err) {
      if (err.code === 11000) {
        throw new ApiError(409, 'Event code already exists');
      }
      throw err;
    }
  }

  export async function updateEvent(id, updates) {
    const normalized = {
      ...updates,
      eventCode: updates.eventCode ? updates.eventCode.toUpperCase() : updates.eventCode,
    };
  
    if (normalized.dateTime && new Date(normalized.dateTime) <= new Date()) {
      throw new ApiError(400, 'Event date must be in the future');
    }
  
    try {
      const event = await Event.findByIdAndUpdate(id, normalized, {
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