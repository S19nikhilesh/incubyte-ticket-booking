import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../../src/app.js';
import User from '../../src/models/User.js';
import Event from '../../src/models/Event.js';
import Booking from '../../src/models/Booking.js';
import { signToken } from '../../src/utils/jwt.js';
import bcrypt from 'bcryptjs';

let mongoServer, user, token;

beforeEach(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await Event.syncIndexes();
  user = await User.create({
    name: 'U',
    email: 'u@x.com',
    passwordHash: await bcrypt.hash('s', 10),
  });
  token = signToken(user);
});

afterEach(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('Bookings routes', () => {
  it('GET /api/bookings/me returns user bookings', async () => {
    const res = await request(app)
      .get('/api/bookings/me')
      .set('Cookie', `token=${token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('POST /api/bookings/:id/cancel cancels own booking', async () => {
    const event = await Event.create({
      title: 'E', eventCode: 'E1', category: 'concert', // Added category
      dateTime: new Date(Date.now() + 86400000),
      venue: 'V', ticketPrice: 100, totalSeats: 10, availableSeats: 9,
    });
    const booking = await Booking.create({
      userId: user._id, eventId: event._id,
      numberOfTickets: 1, ticketPriceAtBooking: 100, totalPrice: 100,
    });
    const res = await request(app)
      .post(`/api/bookings/${booking._id}/cancel`) // Changed to POST
      .set('Cookie', `token=${token}`);
    expect(res.status).toBe(200);
  });
});

describe('Admin event routes', () => {
  it('DELETE /api/events/:id requires admin', async () => {
    const event = await Event.create({
      title: 'E', eventCode: 'E2', category: 'concert', // Added category
      dateTime: new Date(Date.now() + 86400000),
      venue: 'V', ticketPrice: 100, totalSeats: 10, availableSeats: 10,
    });
    const res = await request(app)
      .delete(`/api/events/${event._id}`)
      .set('Cookie', `token=${token}`);
    expect(res.status).toBe(403);
  });

  it('PATCH /api/events/:id/add-seats requires admin', async () => {
    const event = await Event.create({
      title: 'E', eventCode: 'E3', category: 'concert', // Added category
      dateTime: new Date(Date.now() + 86400000),
      venue: 'V', ticketPrice: 100, totalSeats: 10, availableSeats: 10,
    });
    const res = await request(app)
      .patch(`/api/events/${event._id}/add-seats`) // Changed to add-seats
      .set('Cookie', `token=${token}`)
      .send({ seats: 5 }); // Changed to seats
    expect(res.status).toBe(403);
  });
});