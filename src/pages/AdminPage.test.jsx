import { screen } from '@testing-library/react';
import { renderWithProviders, loginAs } from '../testUtils';
import AdminPage from './AdminPage';

const backlogs = {
  alice: [
    { id: 1, name: 'Game One', background_image: null, released: '2020-01-01', status: 'Backlog' },
    { id: 2, name: 'Game Two', background_image: null, released: '2021-01-01', status: 'Playing' }
  ],
  bob: [
    { id: 3, name: 'Game Three', background_image: null, released: '2022-01-01', status: 'Completed' }
  ]
};

describe('AdminPage', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    loginAs('boss', 'admin');
  });

  test('shows a message when no one has saved games', () => {
    renderWithProviders(<AdminPage />);

    expect(screen.getByText('No users have saved any games yet.')).toBeInTheDocument();
  });

  test('lists every user and their games', () => {
    localStorage.setItem('backlogbuddy-backlogs', JSON.stringify(backlogs));
    renderWithProviders(<AdminPage />);

    expect(screen.getByText('alice')).toBeInTheDocument();
    expect(screen.getByText('bob')).toBeInTheDocument();
    expect(screen.getByText('Game One')).toBeInTheDocument();
    expect(screen.getByText('Game Three')).toBeInTheDocument();
  });

  test('shows the number of games and a status summary for each user', () => {
    localStorage.setItem('backlogbuddy-backlogs', JSON.stringify(backlogs));
    renderWithProviders(<AdminPage />);

    expect(screen.getByText('2 games')).toBeInTheDocument();
    expect(screen.getByText('1 games')).toBeInTheDocument();
    expect(screen.getByText('Backlog: 1 · Playing: 1 · Completed: 0')).toBeInTheDocument();
  });
});