import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import LoginPage from './LoginPage';
import { saveUsers, hashPassword, generateSalt } from '../utils/auth';

function renderLogin(state) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[{ pathname: '/login', state }]}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<p>Home page</p>} />
          <Route path="/backlog" element={<p>Backlog page</p>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
}

// Adds a registered user, as if they had signed up earlier
async function seedUser() {
  const salt = generateSalt();
  const passwordHash = await hashPassword('test1234', salt);
  saveUsers([{ username: 'alice', role: 'regular', salt, passwordHash }]);
}

function fillAndSubmit(username, password) {
  fireEvent.change(screen.getByLabelText('Username'), { target: { value: username } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: password } });
  fireEvent.click(screen.getByRole('button', { name: 'Log In' }));
}

describe('LoginPage', () => {
  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();
    await seedUser();
  });

  test('shows an error when the fields are empty', async () => {
    renderLogin();
    fireEvent.click(screen.getByRole('button', { name: 'Log In' }));

    expect(
      await screen.findByText('Please enter both username and password')
    ).toBeInTheDocument();
  });

  test('shows an error for a wrong password', async () => {
    renderLogin();
    fillAndSubmit('alice', 'wrongpass1');

    expect(await screen.findByText('Invalid username or password')).toBeInTheDocument();
  });

  test('shows the same error for an unknown user', async () => {
    renderLogin();
    fillAndSubmit('ghost', 'test1234');

    expect(await screen.findByText('Invalid username or password')).toBeInTheDocument();
  });

  test('logs in and goes to the home page', async () => {
    renderLogin();
    fillAndSubmit('alice', 'test1234');

    expect(await screen.findByText('Home page')).toBeInTheDocument();
  });

  test('returns the user to the protected page they were trying to open', async () => {
    renderLogin({ from: '/backlog' });
    fillAndSubmit('alice', 'test1234');

    expect(await screen.findByText('Backlog page')).toBeInTheDocument();
  });

    test('blocks the form when the CSRF token does not match the session', async () => {
    renderLogin();
    sessionStorage.setItem('backlogbuddy-csrf', 'a-different-session-token');

    fillAndSubmit('alice', 'test1234');

    expect(await screen.findByText(/Security check failed/)).toBeInTheDocument();
    expect(screen.queryByText('Home page')).not.toBeInTheDocument();
  });

  test('links to the register page', () => {
    renderLogin();

    expect(screen.getByRole('link', { name: 'Create an account' })).toHaveAttribute(
      'href',
      '/register'
    );
  });
});