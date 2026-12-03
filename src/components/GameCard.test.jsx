import { screen, fireEvent } from '@testing-library/react';
import { Routes, Route } from 'react-router-dom';
import { renderWithProviders, loginAs } from '../testUtils';
import GameCard from './GameCard';

const mockGame = {
  id: 1,
  name: 'Test Game',
  released: '2020-01-01',
  background_image: 'https://example.com/image.jpg',
  genres: [{ id: 1, name: 'Action' }],
  rating: 4.5
};

describe('GameCard', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  })

  test('renders the game information', () => {
    renderWithProviders(<GameCard game={mockGame} />);

    expect(screen.getByText('Test Game')).toBeInTheDocument();
    expect(screen.getByText('Released: 2020-01-01')).toBeInTheDocument();
    expect(screen.getByText('Action')).toBeInTheDocument();
    expect(screen.getByAltText('Test Game')).toBeInTheDocument();
  });

  test('links to the game details page', () => {
    renderWithProviders(<GameCard game={mockGame} />);

    expect(screen.getByRole('link')).toHaveAttribute('href', '/games/1');
  });

  test('shows a placeholder when there is no image', () => {
    renderWithProviders(<GameCard game={{ ...mockGame, background_image: null }} />);

    expect(screen.getByText('No image')).toBeInTheDocument();
  });

  test('toggles between add and remove when a logged-in user clicks the button', () => {
    loginAs('tester');
    renderWithProviders(<GameCard game={mockGame} />);

    fireEvent.click(screen.getByRole('button', { name: 'Add to Backlog' }));
    expect(screen.getByRole('button', { name: 'Remove from Backlog' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Remove from Backlog' }));
    expect(screen.getByRole('button', { name: 'Add to Backlog' })).toBeInTheDocument();
  });

  test('sends logged-out visitors to the login page when they click Add', () => {
    renderWithProviders(
      <Routes>
        <Route path="/" element={<GameCard game={mockGame} />} />
        <Route path="/login" element={<p>Login page</p>} />
      </Routes>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Add to Backlog' }));

    expect(screen.getByText('Login page')).toBeInTheDocument();
  });
});