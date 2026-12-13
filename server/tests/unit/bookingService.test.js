import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createBooking, cancelBooking } from '../../src/services/bookingService.js';
import { createEvent } from '../../src/services/eventService.js';
import Event from '../../src/models/Event.js';
import User from '../../src/models/User.js';
import Booking from '../../src/models/Booking.js';


let mongoServer;
let testUser;

beforeEach(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await Event.syncIndexes();

  testUser = await User.create({
    name: 'Test',
    email: 'test@example.com',
    passwordHash: 'hashed',
  });
});

afterEach(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

const makeEvent = async (overrides = {}) =>
  createEvent({
    title: 'Event',
    eventCode: `E${Date.now()}${Math.random()}`.slice(0, 12),
    dateTime: new Date(Date.now() + 86400000),
    venue: 'Ahmedabad',
    ticketPrice: 500,
    totalSeats: 10,
    category: 'concert',
    ...overrides,
});

describe('bookingService.createBooking', () => {
  it('creates a booking and reduces available seats', async () => {
    const event = await makeEvent();
    const booking = await createBooking({
      userId: testUser._id,
      eventId: event._id,
      quantity: 3,
    });

    expect(booking.numberOfTickets).toBe(3);
    expect(booking.totalPrice).toBe(1500);
    expect(booking.status).toBe('confirmed');

    const updated = await Event.findById(event._id);
    expect(updated.availableSeats).toBe(7);
  });

  it('snapshots ticket price at booking time', async () => {
    const event = await makeEvent({ ticketPrice: 500 });
    const booking = await createBooking({
      userId: testUser._id,
      eventId: event._id,
      quantity: 2,
    });

    expect(booking.ticketPriceAtBooking).toBe(500);

    // Change event price — booking total must NOT change
    await Event.findByIdAndUpdate(event._id, { ticketPrice: 1000 });
    const reloaded = await booking.constructor.findById(booking._id);
    expect(reloaded.ticketPriceAtBooking).toBe(500);
    expect(reloaded.totalPrice).toBe(1000); // 500 * 2, not 1000 * 2
  });

  it('rejects quantity 0 with 400', async () => {
    const event = await makeEvent();
    await expect(
      createBooking({ userId: testUser._id, eventId: event._id, quantity: 0 })
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('rejects negative quantity with 400', async () => {
    const event = await makeEvent();
    await expect(
      createBooking({ userId: testUser._id, eventId: event._id, quantity: -2 })
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('rejects decimal quantity with 400', async () => {
    const event = await makeEvent();
    await expect(
      createBooking({ userId: testUser._id, eventId: event._id, quantity: 1.5 })
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('rejects missing quantity with 400', async () => {
    const event = await makeEvent();
    await expect(
      createBooking({ userId: testUser._id, eventId: event._id })
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('rejects quantity greater than available seats with 409', async () => {
    const event = await makeEvent({ totalSeats: 5 });
    await expect(
      createBooking({ userId: testUser._id, eventId: event._id, quantity: 6 })
    ).rejects.toMatchObject({ statusCode: 409 });

    // Seats unchanged after failed booking
    const reloaded = await Event.findById(event._id);
    expect(reloaded.availableSeats).toBe(5);
  });

  it('rejects booking for past event with 400', async () => {
    const event = await makeEvent({
      dateTime: new Date(Date.now() - 86400000),
    }).catch(() => null);
    // Event service rejects past-date creation, so create directly
    const pastEvent = await Event.create({
      title: 'Past',
      eventCode: 'PAST001',
      dateTime: new Date(Date.now() - 86400000),
      venue: 'X',
      ticketPrice: 100,
      totalSeats: 10,
      availableSeats: 10,
      category: 'sports'
    });

    await expect(
      createBooking({ userId: testUser._id, eventId: pastEvent._id, quantity: 1 })
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('prevents overselling under concurrent bookings', async () => {
    const event = await makeEvent({ totalSeats: 5 });

    // Fire 10 concurrent bookings for 1 seat each
    const results = await Promise.allSettled(
      Array.from({ length: 10 }, () =>
        createBooking({ userId: testUser._id, eventId: event._id, quantity: 1 })
      )
    );

    const succeeded = results.filter((r) => r.status === 'fulfilled').length;
    const failed = results.filter((r) => r.status === 'rejected').length;

    expect(succeeded).toBe(5);
    expect(failed).toBe(5);

    const reloaded = await Event.findById(event._id);
    expect(reloaded.availableSeats).toBe(0);
  });
});

describe('bookingService.cancelBooking', () => {
    it('cancels own booking and returns seats', async () => {
      const event = await makeEvent({ totalSeats: 10 });
      const booking = await createBooking({
        userId: testUser._id,
        eventId: event._id,
        quantity: 3,
      });
  
      const cancelled = await cancelBooking({
        bookingId: booking._id,
        userId: testUser._id,
      });
  
      expect(cancelled.status).toBe('cancelled');
  
      const reloaded = await Event.findById(event._id);
      expect(reloaded.availableSeats).toBe(10); // 7 + 3 returned
    });
  
    it('rejects cancellation by non-owner with 404', async () => {
      const event = await makeEvent();
      const booking = await createBooking({
        userId: testUser._id,
        eventId: event._id,
        quantity: 1,
      });
  
      const otherUser = await User.create({
        name: 'Other',
        email: 'other@example.com',
        passwordHash: 'hashed',
      });
  
      await expect(
        cancelBooking({ bookingId: booking._id, userId: otherUser._id })
      ).rejects.toMatchObject({ statusCode: 404 });
    });
  
    it('rejects double cancellation with 400', async () => {
      const event = await makeEvent();
      const booking = await createBooking({
        userId: testUser._id,
        eventId: event._id,
        quantity: 1,
      });
  
      await cancelBooking({ bookingId: booking._id, userId: testUser._id });
  
      await expect(
        cancelBooking({ bookingId: booking._id, userId: testUser._id })
      ).rejects.toMatchObject({ statusCode: 400 });
    });
  
    it('rejects cancellation after event starts with 400', async () => {
      const pastEvent = await Event.create({
        title: 'Past',
        eventCode: 'PAST002',
        dateTime: new Date(Date.now() - 86400000),
        venue: 'X',
        ticketPrice: 100,
        totalSeats: 10,
        availableSeats: 9,
        category: 'sports'
      });
      const booking = await Booking.create({
        userId: testUser._id,
        eventId: pastEvent._id,
        numberOfTickets: 1,
        ticketPriceAtBooking: 100,
        totalPrice: 100,
      });
  
      await expect(
        cancelBooking({ bookingId: booking._id, userId: testUser._id })
      ).rejects.toMatchObject({ statusCode: 400 });
    });
  
    it('does not return seats twice on double cancel attempt', async () => {
      const event = await makeEvent({ totalSeats: 5 });
      const booking = await createBooking({
        userId: testUser._id,
        eventId: event._id,
        quantity: 2,
      });
  
      await cancelBooking({ bookingId: booking._id, userId: testUser._id });
      await expect(
        cancelBooking({ bookingId: booking._id, userId: testUser._id })
      ).rejects.toMatchObject({ statusCode: 400 });
  
      const reloaded = await Event.findById(event._id);
      expect(reloaded.availableSeats).toBe(5); // 3 + 2, not 3 + 2 + 2
    });
  });