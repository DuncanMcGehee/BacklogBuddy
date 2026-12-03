import '@testing-library/jest-dom';
import { webcrypto } from 'node:crypto';

// jsdom has no crypto.subtle, which password hashing needs, so use Node's version
if (!globalThis.crypto?.subtle) {
  Object.defineProperty(globalThis, 'crypto', { value: webcrypto, configurable: true });
}