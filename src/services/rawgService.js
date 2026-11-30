const API_KEY = import.meta.env.VITE_RAWG_API_KEY;
const BASE_URL = import.meta.env.VITE_RAWG_BASE_URL;

// Fetches JSON and retries on network failures and server (5xx) errors.
// Client errors (4xx) such as a bad key will not succeed on retry, so they stop immediately.
async function fetchJson(url, errorMessage, retries = 2) {
  let lastError = new Error(errorMessage);

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url);

      if (response.ok) {
        return await response.json();
      }

      lastError = new Error(errorMessage);
      if (response.status < 500) {
        break;
      }
    } catch {
      // Network failure: keep a clean error and try again
      lastError = new Error(errorMessage);
    }
  }

  throw lastError;
}

export async function getPopularGames() {
  const data = await fetchJson(
    `${BASE_URL}/games?key=${API_KEY}&ordering=-added&page_size=20`,
    'Failed to fetch games'
  );
  return data.results;
}

export async function searchGames(query) {
  const data = await fetchJson(
    `${BASE_URL}/games?key=${API_KEY}&search=${encodeURIComponent(query)}&page_size=20`,
    'Failed to search games'
  );
  return data.results;
}

export async function getGameById(id) {
  return await fetchJson(
    `${BASE_URL}/games/${id}?key=${API_KEY}`,
    'Failed to fetch game details'
  );
}