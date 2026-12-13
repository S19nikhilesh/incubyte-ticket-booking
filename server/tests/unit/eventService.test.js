import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createEvent, updateEvent } from '../../src/services/eventService.js';
import Event from '../../src/models/Event.js';

let mongoServer;

beforeEach(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await Event.syncIndexes();
});

afterEach(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

const validEvent = () => ({
  title: 'Tech Meetup',
  eventCode: 'TECH2026',
  description: 'A meetup',
  dateTime: new Date(Date.now() + 86400000),
  venue: 'Ahmedabad',
  ticketPrice: 500,
  totalSeats: 100,
  category: 'conference',   
});

describe('eventService.createEvent', () => {
  it('creates an event successfully', async () => {
    const event = await createEvent(validEvent());
    expect(event._id).toBeDefined();
    expect(event.eventCode).toBe('TECH2026');
    expect(event.availableSeats).toBe(100);
  });

  it('rejects duplicate event code with 409', async () => {
    await createEvent(validEvent());

    await expect(createEvent({ ...validEvent(), title: 'Another' }))
      .rejects.toMatchObject({ statusCode: 409 });
  });

  it('rejects duplicate event code case-insensitively', async () => {
    await createEvent(validEvent());

    await expect(createEvent({ ...validEvent(), eventCode: 'tech2026' }))
      .rejects.toMatchObject({ statusCode: 409 });
  });

  it('rejects past date with 400', async () => {
    await expect(createEvent({
      ...validEvent(),
      eventCode: 'PAST001',
      dateTime: new Date(Date.now() - 86400000),
    })).rejects.toMatchObject({ statusCode: 400 });
  });
});

describe('eventService.updateEvent', () => {
  it('updates event fields', async () => {
    const event = await createEvent(validEvent());
    const updated = await updateEvent(event._id, { title: 'New Title' });
    expect(updated.title).toBe('New Title');
  });

  it('rejects updating to a code already used by another event', async () => {
    await createEvent(validEvent());
    const second = await createEvent({ ...validEvent(), eventCode: 'SECOND01' });

    await expect(updateEvent(second._id, { eventCode: 'TECH2026' }))
      .rejects.toMatchObject({ statusCode: 409 });
  });

  it('allows updating an event keeping its own code', async () => {
    const event = await createEvent(validEvent());
    const updated = await updateEvent(event._id, {
      eventCode: 'TECH2026',
      title: 'Updated',
    });
    expect(updated.title).toBe('Updated');
  });
});