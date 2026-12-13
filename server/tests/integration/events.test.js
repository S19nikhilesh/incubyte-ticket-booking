import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../../src/app.js';
import User from '../../src/models/User.js';
import Event from '../../src/models/Event.js';
import { signToken } from '../../src/utils/jwt.js';
import bcrypt from 'bcryptjs';

let mongoServer;
let adminToken;
let userToken;

const validEvent = {
  title: 'Tech Meetup',
  eventCode: 'TECH2026',
  description: 'A meetup',
  dateTime: new Date(Date.now() + 86400000).toISOString(),
  venue: 'Ahmedabad',
  ticketPrice: 500,
  totalSeats: 100,
  category: 'theatre' 
};

beforeEach(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await Event.syncIndexes();
  
  const admin = await User.create({
    name: 'Admin',
    email: 'admin@example.com',
    passwordHash: await bcrypt.hash('secret123', 10),
    role: 'admin',
  });
  adminToken = signToken(admin);

  const user = await User.create({
    name: 'User',
    email: 'user@example.com',
    passwordHash: await bcrypt.hash('secret123', 10),
    role: 'user',
  });
  userToken = signToken(user);
});

afterEach(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('POST /api/events', () => {
  it('admin can create event (201)', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Cookie', `token=${adminToken}`)
      .send(validEvent);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.eventCode).toBe('TECH2026');
  });

  it('regular user cannot create event (403)', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Cookie', `token=${userToken}`)
      .send(validEvent);

    expect(res.status).toBe(403);
  });

  it('unauthenticated cannot create event (401)', async () => {
    const res = await request(app).post('/api/events').send(validEvent);
    expect(res.status).toBe(401);
  });

  it('rejects duplicate event code (409)', async () => {
    await request(app)
      .post('/api/events')
      .set('Cookie', `token=${adminToken}`)
      .send(validEvent);

    const res = await request(app)
      .post('/api/events')
      .set('Cookie', `token=${adminToken}`)
      .send({ ...validEvent, title: 'Another' });

    expect(res.status).toBe(409);
  });
});

describe('GET /api/events', () => {
  it('returns upcoming events only', async () => {
    await request(app)
      .post('/api/events')
      .set('Cookie', `token=${adminToken}`)
      .send(validEvent);

    const res = await request(app).get('/api/events');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
  });
});