import { getCsrfToken, isValidCsrfToken } from './csrf';

describe('CSRF token', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  test('creates a token and reuses it for the whole session', () => {
    const first = getCsrfToken();
    const second = getCsrfToken();

    expect(first).not.toBe('');
    expect(first).toBe(second);
  });

  test('accepts the matching token', () => {
    expect(isValidCsrfToken(getCsrfToken())).toBe(true);
  });

  test.each([
    ['a wrong token', 'wrong'],
    ['an empty token', ''],
    ['a missing token', null]
  ])('rejects %s', (_label, token) => {
    getCsrfToken();

    expect(isValidCsrfToken(token)).toBe(false);
  });
});