import { describe, it, expect } from 'vitest';
import { getPagination, paginatedResponse } from './pagination.js';

describe('getPagination', () => {
  it('returns defaults when query is empty', () => {
    const result = getPagination({});
    expect(result).toEqual({ page: 1, limit: 10, skip: 0 });
  });

  it('calculates skip correctly', () => {
    const result = getPagination({ page: '3', limit: '20' });
    expect(result).toEqual({ page: 3, limit: 20, skip: 40 });
  });

  it('clamps page to minimum 1', () => {
    const result = getPagination({ page: '-5' });
    expect(result.page).toBe(1);
  });

  it('clamps limit to maximum 100', () => {
    const result = getPagination({ limit: '500' });
    expect(result.limit).toBe(100);
  });

  it('falls back to default limit of 10 when limit is 0 (falsy)', () => {
    // parseInt('0') is falsy, so the || 10 default applies
    const result = getPagination({ limit: '0' });
    expect(result.limit).toBe(10);
  });
});

describe('paginatedResponse', () => {
  it('builds correct pagination envelope', () => {
    const data = [{ id: 1 }];
    const result = paginatedResponse(data, 50, 2, 10);
    expect(result.data).toBe(data);
    expect(result.pagination.total).toBe(50);
    expect(result.pagination.totalPages).toBe(5);
    expect(result.pagination.hasNextPage).toBe(true);
    expect(result.pagination.hasPrevPage).toBe(true);
  });

  it('sets hasNextPage false on last page', () => {
    const result = paginatedResponse([], 10, 1, 10);
    expect(result.pagination.hasNextPage).toBe(false);
    expect(result.pagination.hasPrevPage).toBe(false);
  });
});
