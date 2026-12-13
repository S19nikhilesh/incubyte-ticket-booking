import { describe, it, expect } from 'vitest';
import Event from '../../src/models/Event.js';

describe('Event Model', () => {
  const validEvent = {
    title: 'Tech Meetup',
    eventCode: 'TECH2026',
    description: 'A meetup',
    dateTime: new Date(Date.now() + 86400000), // tomorrow
    venue: 'Ahmedabad',
    ticketPrice: 500,
    totalSeats: 100,
    availableSeats: 100,
     category: 'concert'
  };

  it('validates a correct event', () => {
    const event = new Event(validEvent);
    expect(event.validateSync()).toBeUndefined();
  });

  it('requires title, eventCode, dateTime, venue, ticketPrice, totalSeats', () => {
    const event = new Event({});
    const err = event.validateSync();
    expect(err.errors.title).toBeDefined();
    expect(err.errors.eventCode).toBeDefined();
    expect(err.errors.dateTime).toBeDefined();
    expect(err.errors.venue).toBeDefined();
    expect(err.errors.ticketPrice).toBeDefined();
    expect(err.errors.totalSeats).toBeDefined();
  });

  it('rejects negative ticket price', () => {
    const event = new Event({ ...validEvent, ticketPrice: -100 });
    expect(event.validateSync().errors.ticketPrice).toBeDefined();
  });

  it('rejects negative total seats', () => {
    const event = new Event({ ...validEvent, totalSeats: -5 });
    expect(event.validateSync().errors.totalSeats).toBeDefined();
  });

  it('defaults availableSeats to totalSeats if not provided', () => {
    const { availableSeats, ...rest } = validEvent;
    const event = new Event(rest);
    expect(event.availableSeats).toBe(100);
  });

  it('uppercases eventCode automatically', () => {
    const event = new Event({ ...validEvent, eventCode: 'tech2026' });
    expect(event.eventCode).toBe('TECH2026');
  });
});