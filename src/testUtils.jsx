import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { BacklogProvider } from './context/BacklogContext';
import { createToken, saveToken } from './utils/auth';

// Saves a valid session token, as if the user had logged in.
// Call it BEFORE rendering, because AuthProvider reads the token on mount.
export function loginAs(username = 'tester', role = 'regular') {
  saveToken(createToken({ username, role }));
}

export function renderWithProviders(ui, { route = '/' } = {}) {
  return render(
    <AuthProvider>
      <BacklogProvider>
        <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
      </BacklogProvider>
    </AuthProvider>
  );
}