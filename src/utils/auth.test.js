import {
  createToken,
  decodeToken,
  isTokenExpired,
  hashPassword,
  generateSalt,
  loadUsers,
  getStoredToken,
  saveToken,
  clearToken
} from './auth';

describe('token helpers', () => {
  test('createToken builds a three-part token', () => {
    const token = createToken({ username: 'alice', role: 'regular' });

    expect(token.split('.')).toHaveLength(3);
  });

  test('decodeToken returns the user details and a future expiry', () => {
    const payload = decodeToken(createToken({ username: 'alice', role: 'admin' }));

    expect(payload.username).toBe('alice');
    expect(payload.role).toBe('admin');
    expect(isTokenExpired(payload)).toBe(false);
  });

  test.each([
    ['an empty string', ''],
    ['text with no dots', 'abc'],
    ['an invalid payload', 'a.b.c'],
    ['null', null]
  ])('decodeToken returns null for %s', (_label, token) => {
    expect(decodeToken(token)).toBeNull();
  });

  test('decodeToken returns null when required fields are missing', () => {
    const token = `header.${btoa(JSON.stringify({ foo: 1 }))}.signature`;

    expect(decodeToken(token)).toBeNull();
  });

  test('isTokenExpired is true for a past expiry', () => {
    expect(isTokenExpired({ exp: Math.floor(Date.now() / 1000) - 10 })).toBe(true);
  });
});

describe('token storage', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  test('saves, reads, and clears the token', () => {
    saveToken('abc');
    expect(getStoredToken()).toBe('abc');

    clearToken();
    expect(getStoredToken()).toBeNull();
  });
});

describe('password hashing', () => {
  test('is the same for the same password and salt', async () => {
    const first = await hashPassword('test1234', 'salt');
    const second = await hashPassword('test1234', 'salt');

    expect(first).toBe(second);
  });

  test('is different for a different salt', async () => {
    const first = await hashPassword('test1234', 'salt-one');
    const second = await hashPassword('test1234', 'salt-two');

    expect(first).not.toBe(second);
  });

  test('never contains the plain password', async () => {
    const hash = await hashPassword('test1234', generateSalt());

    expect(hash).toHaveLength(64);
    expect(hash).not.toContain('test1234');
  });
});

describe('loadUsers', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('returns an empty list when nothing is saved', () => {
    expect(loadUsers()).toEqual([]);
  });

  test('returns an empty list for invalid JSON', () => {
    localStorage.setItem('backlogbuddy-users', 'not valid json');

    expect(loadUsers()).toEqual([]);
  });

  test('returns an empty list when the saved value is not an array', () => {
    localStorage.setItem('backlogbuddy-users', JSON.stringify({ a: 1 }));

    expect(loadUsers()).toEqual([]);
  });

  test('returns saved users', () => {
    localStorage.setItem('backlogbuddy-users', JSON.stringify([{ username: 'alice' }]));

    expect(loadUsers()).toEqual([{ username: 'alice' }]);
  });
});