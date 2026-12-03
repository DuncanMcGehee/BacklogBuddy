import { validateUsername, validatePassword } from './validation';

describe('validateUsername', () => {
  test('accepts a valid username', () => {
    expect(validateUsername('alice_01')).toBe('');
  });

  test.each([
    ['empty', '', 'Username is required'],
    ['too short', 'ab', 'Username must be 3 to 20 characters'],
    ['too long', 'a'.repeat(21), 'Username must be 3 to 20 characters'],
    ['has spaces', 'alice smith', 'Username can only contain letters, numbers, and underscores'],
    ['has markup', '<script>', 'Username can only contain letters, numbers, and underscores']
  ])('rejects a username that is %s', (_label, value, message) => {
    expect(validateUsername(value)).toBe(message);
  });
});

describe('validatePassword', () => {
  test('accepts a valid password', () => {
    expect(validatePassword('test1234')).toBe('');
  });

  test.each([
    ['empty', '', 'Password is required'],
    ['too short', 'abc12', 'Password must be at least 8 characters'],
    ['has no number', 'abcdefgh', 'Password must include at least one letter and one number'],
    ['has no letter', '12345678', 'Password must include at least one letter and one number']
  ])('rejects a password that is %s', (_label, value, message) => {
    expect(validatePassword(value)).toBe(message);
  });
});