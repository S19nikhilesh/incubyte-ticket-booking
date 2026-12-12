import { describe, it, expect } from 'vitest';
import mongoose from 'mongoose';
import User from '../../src/models/User.js';

describe('User Model', () => {
  it('requires name, email, passwordHash', async () => {
    const user = new User({});
    const err = user.validateSync();
    expect(err.errors.name).toBeDefined();
    expect(err.errors.email).toBeDefined();
    expect(err.errors.passwordHash).toBeDefined();
  });

  it('rejects invalid email format', async () => {
    const user = new User({
      name: 'Test',
      email: 'not-an-email',
      passwordHash: 'hashed',
    });
    const err = user.validateSync();
    expect(err.errors.email).toBeDefined();
  });

  it('defaults role to user', () => {
    const user = new User({
      name: 'Test',
      email: 'test@example.com',
      passwordHash: 'hashed',
    });
    expect(user.role).toBe('user');
  });

  it('lowercases email automatically', () => {
    const user = new User({
      name: 'Test',
      email: 'TEST@EXAMPLE.COM',
      passwordHash: 'hashed',
    });
    expect(user.email).toBe('test@example.com');
  });
});