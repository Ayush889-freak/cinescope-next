import 'server-only'; // build error if a client component ever imports this file

const BASE = 'https://api.themoviedb.org/3';

// Official TMDB image CDN. Sizes: w185 (small profile), h632 (large profile), w342 (poster).
export const imageUrl = (path, size) => (path ? `https://image.tmdb.org/t/p/${size}${path}` : null);

// Server-only fetch. The token is read from a non-NEXT_PUBLIC env var, so it never reaches the browser.
async function tmdbGet(path, params = {}) {
  const token = process.env.TMDB_READ_ACCESS_TOKEN;
  if (!token) throw new Error('TMDB_READ_ACCESS_TOKEN is not set');
  const url = new URL(BASE + path);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    next: { revalidate: 60 * 60 * 24 }, // cache for a day; person data changes slowly
  });
  if (res.status === 404) return null;
  if (res.status === 429) throw new Error('TMDB rate limit reached');
  if (!res.ok) throw new Error(`TMDB error ${res.status}`);
  return res.json();
}

// Person details + movie/TV credits in a single request. Returns null if not found.
export async function getPerson(id) {
  if (!/^\d+$/.test(id)) return null;
  return tmdbGet(`/person/${id}`, { append_to_response: 'combined_credits' });
}
