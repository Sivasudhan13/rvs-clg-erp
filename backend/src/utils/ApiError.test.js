import { describe, it, expect } from 'vitest';
import ApiError from './ApiError.js';

describe('ApiError', () => {
  it('creates a 400 bad request error', () => {
    const err = ApiError.badRequest('Bad input');
    expect(err).toBeInstanceOf(Error);
    expect(err.statusCode).toBe(400);
    expect(err.message).toBe('Bad input');
    expect(err.success).toBe(false);
  });

  it('creates a 401 unauthorized error with default message', () => {
    const err = ApiError.unauthorized();
    expect(err.statusCode).toBe(401);
    expect(err.message).toBe('Unauthorized');
  });

  it('creates a 403 forbidden error', () => {
    const err = ApiError.forbidden('No access');
    expect(err.statusCode).toBe(403);
    expect(err.message).toBe('No access');
  });

  it('creates a 404 not found error', () => {
    const err = ApiError.notFound('Not found');
    expect(err.statusCode).toBe(404);
  });

  it('creates a 409 conflict error', () => {
    const err = ApiError.conflict('Duplicate');
    expect(err.statusCode).toBe(409);
  });

  it('creates a 500 internal error', () => {
    const err = ApiError.internal();
    expect(err.statusCode).toBe(500);
  });
});
