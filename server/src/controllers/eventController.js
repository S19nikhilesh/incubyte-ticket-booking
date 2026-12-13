import { asyncHandler } from '../utils/asyncHandler.js';
import { createEvent, updateEvent, deleteEvent, addSeats } from '../services/eventService.js';
import Event from '../models/Event.js';

export const create = asyncHandler(async (req, res) => {
  const event = await createEvent(req.body);
  res.status(201).json({ success: true, data: event });
});

export const list = asyncHandler(async (req, res) => {
  const events = await Event.find({ dateTime: { $gt: new Date() } }).sort({ dateTime: 1 });
  res.status(200).json({ success: true, data: events });
});

export const remove = asyncHandler(async (req, res) => {
  await deleteEvent(req.params.id);
  res.status(200).json({ success: true, message: 'Event deleted' });
});

export const seats = asyncHandler(async (req, res) => {
  const event = await addSeats(req.params.id, req.body.count);
  res.status(200).json({ success: true, data: event });
});

export const update = asyncHandler(async (req, res) => {
  const event = await updateEvent(req.params.id, req.body);
  res.status(200).json({ success: true, data: event });
});