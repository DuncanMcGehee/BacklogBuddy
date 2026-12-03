import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import ProtectedRoute from './ProtectedRoute';
import { loginAs } from '../testUtils';

// Shows where the visitor was trying to go, so we can check it was remembered
function LoginStub() {
  const location = useLocation();
  return <p>Login page from {location.state?.from}</p>;
}

function renderRoutes(startAt) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[startAt]}>
        <Routes>
          <Route path="/" element={<p>Home page</p>} />
          <Route path="/login" element={<LoginStub />} />
          <Route
            path="/secret"
            element={
              <ProtectedRoute>
                <p>Secret page</p>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <p>Admin page</p>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  test('sends a logged-out visitor to login and remembers the page', () => {
    renderRoutes('/secret');

    expect(screen.getByText('Login page from /secret')).toBeInTheDocument();
    expect(screen.queryByText('Secret page')).not.toBeInTheDocument();
  });

  test('shows the page to a logged-in user', () => {
    loginAs('alice');
    renderRoutes('/secret');

    expect(screen.getByText('Secret page')).toBeInTheDocument();
  });

  test('sends a logged-out visitor away from the admin page', () => {
    renderRoutes('/admin');

    expect(screen.getByText('Login page from /admin')).toBeInTheDocument();
  });

  test('sends a regular user away from the admin page', () => {
    loginAs('alice', 'regular');
    renderRoutes('/admin');

    expect(screen.getByText('Home page')).toBeInTheDocument();
    expect(screen.queryByText('Admin page')).not.toBeInTheDocument();
  });

  test('lets an admin into the admin page', () => {
    loginAs('boss', 'admin');
    renderRoutes('/admin');

    expect(screen.getByText('Admin page')).toBeInTheDocument();
  });
});