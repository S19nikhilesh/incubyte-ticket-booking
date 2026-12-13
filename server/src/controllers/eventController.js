import { asyncHandler } from '../utils/asyncHandler.js';
import { createEvent, updateEvent, deleteEvent, addSeats } from '../services/eventService.js';
import Event from '../models/Event.js'; // Import Event for search

export const create = asyncHandler(async (req, res) => {
  const event = await createEvent(req.body);
  res.status(201).json({ success: true, data: event });
});

export const list = asyncHandler(async (req, res) => {
  const events = await Event.find({ dateTime: { $gt: new Date() } }).sort({ dateTime: 1 });
  res.status(200).json({ success: true, data: events });
});

// NEW: Update handler
export const update = asyncHandler(async (req, res) => {
  const event = await updateEvent(req.params.id, req.body);
  res.status(200).json({ success: true, data: event });
});

// NEW: Search handler
export const search = asyncHandler(async (req, res) => {
  const { name, venue, category, minPrice, maxPrice } = req.query;
  let query = { dateTime: { $gt: new Date() } };
  
  if (name) query.title = { $regex: name, $options: 'i' };
  if (venue) query.venue = { $regex: venue, $options: 'i' };
  if (category) query.category = category;
  if (minPrice || maxPrice) {
    query.ticketPrice = {};
    if (minPrice) query.ticketPrice.$gte = Number(minPrice);
    if (maxPrice) query.ticketPrice.$lte = Number(maxPrice);
  }
  const events = await Event.find(query).sort({ dateTime: 1 });
  res.status(200).json({ success: true, data: events });
});

export const remove = asyncHandler(async (req, res) => {
  await deleteEvent(req.params.id);
  res.status(200).json({ success: true, message: 'Event deleted' });
});

export const seats = asyncHandler(async (req, res) => {
  const event = await addSeats(req.params.id, req.body.seats); // req.body.seats (PDF format)
  res.status(200).json({ success: true, data: event });
});