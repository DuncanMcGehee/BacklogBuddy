import { screen, fireEvent } from '@testing-library/react';
import { Routes, Route } from 'react-router-dom';
import { renderWithProviders, loginAs } from '../testUtils';
import GameDetailsPage from './GameDetailsPage';
import { getGameById } from '../services/rawgService';

vi.mock('../services/rawgService', () => ({
  getGameById: vi.fn()
}));

const mockGame = {
  id: 1,
  name: 'Detail Game',
  released: '2020-01-01',
  background_image: null,
  genres: [{ id: 1, name: 'Action' }],
  platforms: [{ platform: { name: 'PC' } }],
  description_raw: 'A great game',
  rating: 4.2
};

function renderDetails() {
  return renderWithProviders(
    <Routes>
      <Route path="/games/:id" element={<GameDetailsPage />} />
      <Route path="/login" element={<p>Login page</p>} />
    </Routes>,
    { route: '/games/1' }
  );
}

describe('GameDetailsPage', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.clearAllMocks();
    getGameById.mockResolvedValue(mockGame);
  });

  test('fetches the game using the id from the URL', async () => {
    renderDetails();

    expect(await screen.findByText('Detail Game')).toBeInTheDocument();
    expect(getGameById).toHaveBeenCalledWith('1');
  });

  test('shows the game details', async () => {
    renderDetails();

    expect(await screen.findByText('Genres: Action')).toBeInTheDocument();
    expect(screen.getByText('Platforms: PC')).toBeInTheDocument();
    expect(screen.getByText('A great game')).toBeInTheDocument();
  });

  test('lets a logged-in user add and remove the game', async () => {
    loginAs('tester');
    renderDetails();

    fireEvent.click(await screen.findByRole('button', { name: 'Add to Backlog' }));
    expect(screen.getByRole('button', { name: 'Remove from Backlog' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Remove from Backlog' }));
    expect(screen.getByRole('button', { name: 'Add to Backlog' })).toBeInTheDocument();
  });

  test('sends a logged-out visitor to the login page when they click Add', async () => {
    renderDetails();

    fireEvent.click(await screen.findByRole('button', { name: 'Add to Backlog' }));

    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  test('shows an error message when the request fails', async () => {
    getGameById.mockRejectedValue(new Error('fail'));
    renderDetails();

    expect(
      await screen.findByText('Failed to load this game. Please try again later.')
    ).toBeInTheDocument();
  });

  test('shows a Try Again button that fetches the game again', async () => {
    getGameById.mockRejectedValueOnce(new Error('fail'));
    renderDetails();

    fireEvent.click(await screen.findByRole('button', { name: 'Try Again' }));

    expect(await screen.findByText('Detail Game')).toBeInTheDocument();
    expect(getGameById).toHaveBeenCalledTimes(2);
  });
});