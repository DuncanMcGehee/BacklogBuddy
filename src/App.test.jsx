import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

vi.mock('./services/rawgService', () => ({
  getPopularGames: vi.fn().mockResolvedValue([]),
  searchGames: vi.fn(),
  getGameById: vi.fn()
}));

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    window.history.pushState({}, '', '/');
  });

    test('renders the header navigation for logged-out visitors', async () => {
    render(<App />);

    expect(screen.getByText('🎮 BacklogBuddy')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Browse' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'About' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Register' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /My Backlog/ })).not.toBeInTheDocument();
    await screen.findByText('No games found.');
  });

  test('shows the RAWG credit link in the footer', async () => {
    render(<App />);

    expect(screen.getByRole('link', { name: 'RAWG' })).toHaveAttribute(
      'href',
      'https://rawg.io'
    );
    await screen.findByText('No games found.');
  });

  test('navigates to the About page', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('link', { name: 'About' }));

    expect(await screen.findByText('About BacklogBuddy')).toBeInTheDocument();
  });

  test('shows the 404 page for unknown routes', () => {
    window.history.pushState({}, '', '/xyz');
    render(<App />);

    expect(screen.getByText('404 - Page Not Found')).toBeInTheDocument();
  });

  test('sends a logged-out visitor from the backlog page to login', async () => {
    window.history.pushState({}, '', '/backlog');
    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Log In' })).toBeInTheDocument();
  });

  test('lets a visitor register and then log out', async () => {
    window.history.pushState({}, '', '/register');
    render(<App />);

    fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'alice' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'test1234' } });
    fireEvent.change(screen.getByLabelText('Confirm Password'), {
      target: { value: 'test1234' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Create Account' }));

    expect(await screen.findByRole('link', { name: /My Backlog/ })).toBeInTheDocument();
    expect(screen.getByText('Account created. Welcome, alice!')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Logout' }));

    expect(await screen.findByRole('link', { name: 'Login' })).toBeInTheDocument();
    await screen.findByText('No games found.');
  });
});