import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import RegisterPage from './RegisterPage';
import { saveUsers, hashPassword, generateSalt, getStoredToken } from '../utils/auth';

function renderRegister() {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/register']}>
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={<p>Home page</p>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
}

function fillForm(username, password, confirmPassword = password) {
  fireEvent.change(screen.getByLabelText('Username'), { target: { value: username } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: password } });
  fireEvent.change(screen.getByLabelText('Confirm Password'), {
    target: { value: confirmPassword }
  });
}

function submit() {
  fireEvent.click(screen.getByRole('button', { name: 'Create Account' }));
}

describe('RegisterPage', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  test('shows errors when the form is empty', async () => {
    renderRegister();
    submit();

    expect(await screen.findByText('Username is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
  });

  test('rejects usernames with unsafe characters', async () => {
    renderRegister();
    fillForm('<script>', 'test1234');
    submit();

    expect(
      await screen.findByText('Username can only contain letters, numbers, and underscores')
    ).toBeInTheDocument();
  });

  test('rejects a password without a number', async () => {
    renderRegister();
    fillForm('alice', 'abcdefgh');
    submit();

    expect(
      await screen.findByText('Password must include at least one letter and one number')
    ).toBeInTheDocument();
  });

  test('rejects mismatched passwords', async () => {
    renderRegister();
    fillForm('alice', 'test1234', 'different1');
    submit();

    expect(await screen.findByText('Passwords do not match')).toBeInTheDocument();
  });

  test('creates an account, logs in, and goes home', async () => {
    renderRegister();
    fillForm('alice', 'test1234');
    submit();

    expect(await screen.findByText('Home page')).toBeInTheDocument();
    expect(getStoredToken()).not.toBeNull();

    const users = JSON.parse(localStorage.getItem('backlogbuddy-users'));
    expect(users).toHaveLength(1);
    expect(users[0].username).toBe('alice');
    expect(users[0].role).toBe('regular');
    expect(localStorage.getItem('backlogbuddy-users')).not.toContain('test1234');
  });

  test('saves the admin role when it is chosen', async () => {
    renderRegister();
    fillForm('boss', 'test1234');
    fireEvent.change(screen.getByLabelText('Account Type'), { target: { value: 'admin' } });
    submit();

    await screen.findByText('Home page');
    const users = JSON.parse(localStorage.getItem('backlogbuddy-users'));
    expect(users[0].role).toBe('admin');
  });

  test('shows an error when the username is already taken', async () => {
    const salt = generateSalt();
    saveUsers([
      {
        username: 'alice',
        role: 'regular',
        salt,
        passwordHash: await hashPassword('test1234', salt)
      }
    ]);
    renderRegister();
    fillForm('alice', 'test1234');
    submit();

    expect(await screen.findByText('That username is already taken')).toBeInTheDocument();
    expect(screen.queryByText('Home page')).not.toBeInTheDocument();
  });

    test('blocks the form when the CSRF token does not match the session', async () => {
    renderRegister();
    sessionStorage.setItem('backlogbuddy-csrf', 'a-different-session-token');

    fillForm('alice', 'test1234');
    submit();

    expect(await screen.findByText(/Security check failed/)).toBeInTheDocument();
    expect(localStorage.getItem('backlogbuddy-users')).toBeNull();
  });
});