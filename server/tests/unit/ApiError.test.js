import { describe, it, expect } from 'vitest';
import ApiError from '../../src/utils/ApiError.js';

describe('ApiError', () => {
  it('stores status code and message', () => {
    const err = new ApiError(409, 'Event code already exists');

    expect(err.statusCode).toBe(409);
    expect(err.message).toBe('Event code already exists');
    expect(err.isOperational).toBe(true);
    expect(err).toBeInstanceOf(Error);
  });

  it('defaults isOperational to true', () => {
    const err = new ApiError(400, 'Bad request');
    expect(err.isOperational).toBe(true);
  });
});