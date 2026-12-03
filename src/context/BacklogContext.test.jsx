import { render, screen, fireEvent } from '@testing-library/react';
import { AuthProvider } from './AuthContext';
import { BacklogProvider, useBacklog } from './BacklogContext';
import { loginAs } from '../testUtils';

const game = {
  id: 1,
  name: 'Test Game',
  background_image: null,
  released: '2020-01-01'
};

function TestComponent() {
  const { entries, addToBacklog, updateStatus, removeFromBacklog } = useBacklog();

  return (
    <div>
      <p data-testid="count">{entries.length}</p>
      <p data-testid="status">{entries[0]?.status ?? 'none'}</p>
      <button onClick={() => addToBacklog(game)}>add</button>
      <button onClick={() => updateStatus(1, 'Playing')}>play</button>
      <button onClick={() => removeFromBacklog(1)}>remove</button>
    </div>
  );
}

function renderBacklog() {
  return render(
    <AuthProvider>
      <BacklogProvider>
        <TestComponent />
      </BacklogProvider>
    </AuthProvider>
  );
}

describe('BacklogContext', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    loginAs('tester');
  });

  test('starts with an empty backlog', () => {
    renderBacklog();
    expect(screen.getByTestId('count')).toHaveTextContent('0');
  });

  test('adds a game with the Backlog status', () => {
    renderBacklog();
    fireEvent.click(screen.getByText('add'));

    expect(screen.getByTestId('count')).toHaveTextContent('1');
    expect(screen.getByTestId('status')).toHaveTextContent('Backlog');
  });

  test('does not add the same game twice', () => {
    renderBacklog();
    fireEvent.click(screen.getByText('add'));
    fireEvent.click(screen.getByText('add'));

    expect(screen.getByTestId('count')).toHaveTextContent('1');
  });

  test('updates a game status', () => {
    renderBacklog();
    fireEvent.click(screen.getByText('add'));
    fireEvent.click(screen.getByText('play'));

    expect(screen.getByTestId('status')).toHaveTextContent('Playing');
  });

  test('removes a game', () => {
    renderBacklog();
    fireEvent.click(screen.getByText('add'));
    fireEvent.click(screen.getByText('remove'));

    expect(screen.getByTestId('count')).toHaveTextContent('0');
  });

  test('does nothing when nobody is logged in', () => {
    sessionStorage.clear();
    renderBacklog();
    fireEvent.click(screen.getByText('add'));

    expect(screen.getByTestId('count')).toHaveTextContent('0');
  });

  test('keeps a separate backlog for each user', () => {
    sessionStorage.clear();
    loginAs('alice');
    const aliceView = renderBacklog();
    fireEvent.click(screen.getByText('add'));
    expect(screen.getByTestId('count')).toHaveTextContent('1');
    aliceView.unmount();

    // Bob logs in and must not see Alice's games
    sessionStorage.clear();
    loginAs('bob');
    const bobView = renderBacklog();
    expect(screen.getByTestId('count')).toHaveTextContent('0');
    bobView.unmount();

    // Alice's game is still saved when she comes back
    sessionStorage.clear();
    loginAs('alice');
    renderBacklog();
    expect(screen.getByTestId('count')).toHaveTextContent('1');
  });

  test('saves the backlog to localStorage under the username', () => {
    renderBacklog();
    fireEvent.click(screen.getByText('add'));

    const saved = JSON.parse(localStorage.getItem('backlogbuddy-backlogs'));
    expect(saved.tester).toHaveLength(1);
    expect(saved.tester[0].name).toBe('Test Game');
  });

  test('loads saved entries from localStorage', () => {
    localStorage.setItem(
      'backlogbuddy-backlogs',
      JSON.stringify({ tester: [{ ...game, status: 'Completed' }] })
    );
    renderBacklog();

    expect(screen.getByTestId('count')).toHaveTextContent('1');
    expect(screen.getByTestId('status')).toHaveTextContent('Completed');
  });

  test('falls back to an empty backlog when saved data is invalid', () => {
    localStorage.setItem('backlogbuddy-backlogs', 'not valid json');
    renderBacklog();

    expect(screen.getByTestId('count')).toHaveTextContent('0');
  });

  test('throws when used outside the provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => render(<TestComponent />)).toThrow(
      'useBacklog must be used within BacklogProvider'
    );

    spy.mockRestore();
  });
});