import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { registerUser, loginUser } from '../../src/services/authService.js';
import User from '../../src/models/User.js';

let mongoServer;

beforeEach(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  await User.syncIndexes(); 
});

afterEach(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('authService.registerUser', () => {
  it('creates user with hashed password', async () => {
    const user = await registerUser({
      name: 'Nikhilesh',
      email: 'nik@example.com',
      password: 'secret123',
    });

    expect(user._id).toBeDefined();
    expect(user.email).toBe('nik@example.com');
    expect(user.passwordHash).not.toBe('secret123');
    expect(user.passwordHash.length).toBeGreaterThan(20);
    expect(user.role).toBe('user');
  });

  it('rejects duplicate email with 409', async () => {
    await registerUser({
      name: 'A',
      email: 'dup@example.com',
      password: 'secret123',
    });

    await expect(
      registerUser({
        name: 'B',
        email: 'dup@example.com',
        password: 'secret456',
      })
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  it('rejects weak password (< 6 chars) with 400', async () => {
    await expect(
      registerUser({
        name: 'A',
        email: 'weak@example.com',
        password: '123',
      })
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('rejects duplicate email case-insensitively', async () => {
    await registerUser({
      name: 'A',
      email: 'Case@Example.com',
      password: 'secret123',
    });

    await expect(
      registerUser({
        name: 'B',
        email: 'case@example.com',
        password: 'secret456',
      })
    ).rejects.toMatchObject({ statusCode: 409 });
  });
});


describe('authService.loginUser', () => {
  it('returns user and token on valid credentials', async () => {
    await registerUser({
      name: 'Nik',
      email: 'nik@example.com',
      password: 'secret123',
    });

    const result = await loginUser({
      email: 'nik@example.com',
      password: 'secret123',
    });

    expect(result.user.email).toBe('nik@example.com');
    expect(result.token).toBeDefined();
    expect(typeof result.token).toBe('string');
    expect(result.token.length).toBeGreaterThan(20);
  });

  it('rejects wrong password with 401', async () => {
    await registerUser({
      name: 'Nik',
      email: 'nik@example.com',
      password: 'secret123',
    });

    await expect(
      loginUser({ email: 'nik@example.com', password: 'wrong' })
    ).rejects.toMatchObject({ statusCode: 401 });
  });

  it('rejects unknown email with 401', async () => {
    await expect(
      loginUser({ email: 'ghost@example.com', password: 'secret123' })
    ).rejects.toMatchObject({ statusCode: 401 });
  });

  it('login is case-insensitive on email', async () => {
    await registerUser({
      name: 'Nik',
      email: 'Nik@Example.com',
      password: 'secret123',
    });

    const result = await loginUser({
      email: 'NIK@example.com',
      password: 'secret123',
    });

    expect(result.user.email).toBe('nik@example.com');
  });
});