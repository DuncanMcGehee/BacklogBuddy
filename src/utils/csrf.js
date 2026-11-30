import { randomHex } from './auth';

const CSRF_KEY = 'backlogbuddy-csrf';

// Returns this session's CSRF token, creating it the first time it is needed.
// Reusing the same token for the whole session keeps it stable across re-renders.
export function getCsrfToken() {
  try {
    let token = sessionStorage.getItem(CSRF_KEY);
    if (!token) {
      token = randomHex(16);
      sessionStorage.setItem(CSRF_KEY, token);
    }
    return token;
  } catch {
    return '';
  }
}

// Forms put the token in a hidden field. On submit we check that the value
// that was submitted matches the one stored for this session.
export function isValidCsrfToken(submittedToken) {
  const expected = getCsrfToken();
  return expected !== '' && submittedToken === expected;
}