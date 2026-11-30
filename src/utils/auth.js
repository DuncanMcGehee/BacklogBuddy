const TOKEN_KEY = 'backlogbuddy-token';
const USERS_KEY = 'backlogbuddy-users';
const TOKEN_LIFETIME_SECONDS = 30 * 60; // sessions last 30 minutes

// JWTs use URL-safe base64 without "=" padding, so convert from regular base64
function toBase64Url(text) {
  return btoa(text).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(text) {
  return atob(text.replace(/-/g, '+').replace(/_/g, '/'));
}

// Builds a mock JWT: header.payload.signature.
// A real backend would sign the token with a secret key; here the signature
// is a placeholder because there is no server to verify it.
export function createToken(user) {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = {
    username: user.username,
    role: user.role,
    iat: now,
    exp: now + TOKEN_LIFETIME_SECONDS
  };

  return `${toBase64Url(JSON.stringify(header))}.${toBase64Url(JSON.stringify(payload))}.mock-signature`;
}

// Returns the token's payload, or null if the token is malformed
export function decodeToken(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }

    const payload = JSON.parse(fromBase64Url(parts[1]));
    const isValid =
      typeof payload.username === 'string' &&
      typeof payload.role === 'string' &&
      typeof payload.exp === 'number';

    return isValid ? payload : null;
  } catch {
    return null;
  }
}

// "exp" is in seconds, Date.now() is in milliseconds
export function isTokenExpired(payload) {
  return payload.exp * 1000 <= Date.now();
}

// The token lives in sessionStorage so it is cleared when the tab closes
export function getStoredToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function saveToken(token) {
  try {
    sessionStorage.setItem(TOKEN_KEY, token);
  } catch {
    console.error('Could not save session');
  }
}

export function clearToken() {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // Nothing to clear if storage is unavailable
  }
}

// Registered users act as our simulated user database
export function loadUsers() {
  try {
    const saved = localStorage.getItem(USERS_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function bytesToHex(bytes) {
  return Array.from(bytes)
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('');
}

export function randomHex(byteCount = 16) {
  return bytesToHex(crypto.getRandomValues(new Uint8Array(byteCount)));
}

export function generateSalt() {
  return randomHex(16);
}

// Passwords are never stored as plain text. We store a salted SHA-256 hash.
export async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(salt + password);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return bytesToHex(new Uint8Array(digest));
}