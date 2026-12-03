import { useState } from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { AuthProvider, useAuth } from './AuthContext';
import { getStoredToken, saveToken } from '../utils/auth';
import { loginAs } from '../testUtils';

function TestComponent() {
  const { user, isAdmin, register, login, logout, notice } = useAuth();
  const [error, setError] = useState('');

  // Runs an auth action and shows any error it throws
  const run = async (action) => {
    try {
      setError('');
      await action();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <p data-testid="user">{user ? user.username : 'nobody'}</p>
      <p data-testid="role">{isAdmin() ? 'admin' : 'not admin'}</p>
      <p data-testid="error">{error}</p>
      <p data-testid="notice">{notice ? notice.text : ''}</p>
      <button onClick={() => run(() => register('alice', 'test1234'))}>register</button>
      <button onClick={() => run(() => register('ALICE', 'test1234'))}>register duplicate</button>
      <button onClick={() => run(() => register('boss', 'test1234', 'admin'))}>register admin</button>
      <button onClick={() => run(() => login('alice', 'test1234'))}>login</button>
      <button onClick={() => run(() => login('alice', 'wrongpass1'))}>login wrong</button>
      <button onClick={() => run(() => login('ghost', 'test1234'))}>login unknown</button>
      <button onClick={logout}>logout</button>
    </div>
  );
}

function renderAuth() {
  return render(
    <AuthProvider>
      <TestComponent />
    </AuthProvider>
  );
}

// Builds a token with any payload, for testing expired or odd tokens
function makeToken(payload) {
  return `header.${btoa(JSON.stringify(payload))}.signature`;
}

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test('starts logged out', () => {
    renderAuth();

    expect(screen.getByTestId('user')).toHaveTextContent('nobody');
    expect(screen.getByTestId('role')).toHaveTextContent('not admin');
  });

  test('registering creates an account and logs the user in', async () => {
    renderAuth();
    fireEvent.click(screen.getByText('register'));

    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('alice'));
    expect(screen.getByTestId('notice')).toHaveTextContent('Account created. Welcome, alice!');
    expect(getStoredToken()).not.toBeNull();
  });

  test('never stores the plain password', async () => {
    renderAuth();
    fireEvent.click(screen.getByText('register'));
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('alice'));

    expect(localStorage.getItem('backlogbuddy-users')).not.toContain('test1234');
  });

  test('registering with the admin role gives admin access', async () => {
    renderAuth();
    fireEvent.click(screen.getByText('register admin'));

    await waitFor(() => expect(screen.getByTestId('role')).toHaveTextContent('admin'));
  });

  test('rejects a duplicate username regardless of capitalization', async () => {
    renderAuth();
    fireEvent.click(screen.getByText('register'));
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('alice'));

    fireEvent.click(screen.getByText('register duplicate'));

    await waitFor(() =>
      expect(screen.getByTestId('error')).toHaveTextContent('That username is already taken')
    );
  });

  test('logs in with the right password after logging out', async () => {
    renderAuth();
    fireEvent.click(screen.getByText('register'));
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('alice'));

    fireEvent.click(screen.getByText('logout'));
    expect(screen.getByTestId('user')).toHaveTextContent('nobody');

    fireEvent.click(screen.getByText('login'));
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('alice'));
    expect(screen.getByTestId('notice')).toHaveTextContent('Welcome back, alice!');
  });

  test('rejects a wrong password', async () => {
    renderAuth();
    fireEvent.click(screen.getByText('register'));
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('alice'));
    fireEvent.click(screen.getByText('logout'));

    fireEvent.click(screen.getByText('login wrong'));

    await waitFor(() =>
      expect(screen.getByTestId('error')).toHaveTextContent('Invalid username or password')
    );
    expect(screen.getByTestId('user')).toHaveTextContent('nobody');
  });

  test('gives the same error for an unknown user', async () => {
    renderAuth();
    fireEvent.click(screen.getByText('login unknown'));

    await waitFor(() =>
      expect(screen.getByTestId('error')).toHaveTextContent('Invalid username or password')
    );
  });

  test('logging out clears the user and the token', async () => {
    renderAuth();
    fireEvent.click(screen.getByText('register'));
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('alice'));

    fireEvent.click(screen.getByText('logout'));

    expect(screen.getByTestId('user')).toHaveTextContent('nobody');
    expect(getStoredToken()).toBeNull();
    expect(screen.getByTestId('notice')).toHaveTextContent('You have been logged out.');
  });

  test('restores the session from a valid stored token', () => {
    loginAs('alice');
    renderAuth();

    expect(screen.getByTestId('user')).toHaveTextContent('alice');
  });

  test('ignores and clears an expired token', () => {
    saveToken(
      makeToken({ username: 'old', role: 'regular', exp: Math.floor(Date.now() / 1000) - 60 })
    );
    renderAuth();

    expect(screen.getByTestId('user')).toHaveTextContent('nobody');
    expect(getStoredToken()).toBeNull();
  });

  test('ignores a malformed token', () => {
    saveToken('not-a-real-token');
    renderAuth();

    expect(screen.getByTestId('user')).toHaveTextContent('nobody');
  });

  test('logs the user out automatically when the token expires', () => {
    vi.useFakeTimers();
    loginAs('alice');
    renderAuth();
    expect(screen.getByTestId('user')).toHaveTextContent('alice');

    act(() => {
      vi.advanceTimersByTime(31 * 60 * 1000);
    });

    expect(screen.getByTestId('user')).toHaveTextContent('nobody');
    expect(screen.getByTestId('notice')).toHaveTextContent('Your session expired');
    expect(getStoredToken()).toBeNull();
  });

  test('throws when used outside the provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => render(<TestComponent />)).toThrow(
      'useAuth must be used within AuthProvider'
    );

    spy.mockRestore();
  });
});