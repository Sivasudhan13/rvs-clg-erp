import { describe, it, expect } from 'vitest';
import { ROLES, hasPermission, canAccessPath } from '../config/permissions.js';

describe('ROLES constants', () => {
  it('defines expected role keys', () => {
    expect(ROLES.SUPER_ADMIN).toBe('super_admin');
    expect(ROLES.ADMIN).toBe('admin');
    expect(ROLES.STUDENT).toBe('student');
    expect(ROLES.FACULTY).toBe('faculty');
  });
});

describe('hasPermission', () => {
  it('returns true when role is in allowed list', () => {
    expect(hasPermission('admin', ['admin', 'super_admin'])).toBe(true);
  });

  it('returns false when role is not in allowed list', () => {
    expect(hasPermission('student', ['admin', 'super_admin'])).toBe(false);
  });

  it('returns false for null/undefined inputs', () => {
    expect(hasPermission(null, ['admin'])).toBe(false);
    expect(hasPermission('admin', null)).toBe(false);
  });
});

describe('canAccessPath', () => {
  it('super_admin can access any path', () => {
    expect(canAccessPath('super_admin', '/master-settings/anything')).toBe(true);
  });

  it('admin can access /dashboard', () => {
    expect(canAccessPath('admin', '/dashboard')).toBe(true);
  });

  it('admin can access /master-settings sub-paths', () => {
    expect(canAccessPath('admin', '/master-settings/users')).toBe(true);
  });

  it('student cannot access /master-settings', () => {
    expect(canAccessPath('student', '/master-settings')).toBe(false);
  });

  it('returns false for unknown role', () => {
    expect(canAccessPath('unknown_role', '/dashboard')).toBe(false);
  });

  it('returns false for empty inputs', () => {
    expect(canAccessPath('', '/dashboard')).toBe(false);
    expect(canAccessPath('admin', '')).toBe(false);
  });
});
