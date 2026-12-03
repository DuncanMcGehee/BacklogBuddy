import { getPopularGames, searchGames, getGameById } from './rawgService';

// Builds a fake fetch response
function okResponse(data) {
  return { ok: true, status: 200, json: async () => data };
}

function errorResponse(status) {
  return { ok: false, status };
}

describe('rawgService', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test('getPopularGames returns the results list', async () => {
    fetch.mockResolvedValue(okResponse({ results: [{ id: 1 }, { id: 2 }] }));

    const games = await getPopularGames();

    expect(games).toEqual([{ id: 1 }, { id: 2 }]);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  test('searchGames encodes the search text', async () => {
    fetch.mockResolvedValue(okResponse({ results: [] }));

    await searchGames('zelda & link');

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('search=zelda%20%26%20link')
    );
  });

  test('getGameById returns the game details', async () => {
    fetch.mockResolvedValue(okResponse({ id: 5, name: 'Detail Game' }));

    const game = await getGameById(5);

    expect(game.name).toBe('Detail Game');
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining('/games/5'));
  });

  test('returns an empty list when the API has no results', async () => {
    fetch.mockResolvedValue(okResponse({ results: [] }));

    expect(await getPopularGames()).toEqual([]);
  });

  test('retries after a server error and then succeeds', async () => {
    fetch
      .mockResolvedValueOnce(errorResponse(500))
      .mockResolvedValueOnce(okResponse({ results: [{ id: 1 }] }));

    const games = await getPopularGames();

    expect(games).toEqual([{ id: 1 }]);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  test('retries after a network failure and then succeeds', async () => {
    fetch
      .mockRejectedValueOnce(new TypeError('Network down'))
      .mockResolvedValueOnce(okResponse({ results: [{ id: 1 }] }));

    const games = await getPopularGames();

    expect(games).toEqual([{ id: 1 }]);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  test('gives up after three attempts', async () => {
    fetch.mockResolvedValue(errorResponse(503));

    await expect(getPopularGames()).rejects.toThrow('Failed to fetch games');
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  test('does not retry client errors such as a bad API key', async () => {
    fetch.mockResolvedValue(errorResponse(401));

    await expect(searchGames('zelda')).rejects.toThrow('Failed to search games');
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  test('getGameById reports a missing game', async () => {
    fetch.mockResolvedValue(errorResponse(404));

    await expect(getGameById(999)).rejects.toThrow('Failed to fetch game details');
  });
});