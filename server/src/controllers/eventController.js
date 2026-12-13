import { asyncHandler } from '../utils/asyncHandler.js';
import { createEvent } from '../services/eventService.js';
import Event from '../models/Event.js';

export const create = asyncHandler(async (req, res) => {
  const event = await createEvent(req.body);
  res.status(201).json({ success: true, data: event });
});

export const list = asyncHandler(async (req, res) => {
  const events = await Event.find({ dateTime: { $gt: new Date() } }).sort({ dateTime: 1 });
  res.status(200).json({ success: true, data: events });
});