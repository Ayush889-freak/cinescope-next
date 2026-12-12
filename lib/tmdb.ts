
const TMDB_BASE_URL = "https://api.themoviedb.org/3";

const token = process.env.TMDB_READ_ACCESS_TOKEN;

if (!token) {
  throw new Error("TMDB_READ_ACCESS_TOKEN is missing from .env.local");
}

// Shared TMDB request with automatic retries
async function tmdbRequest(endpoint: string, revalidate = 3600) {
  const url = `${TMDB_BASE_URL}${endpoint}`;
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          accept: "application/json",
        },
        next: { revalidate },
        signal: AbortSignal.timeout(20000),
      });

      // Retry temporary server errors and rate limits
      if (
        (response.status === 429 || response.status >= 500) &&
        attempt < maxAttempts
      ) {
        await new Promise((resolve) =>
          setTimeout(resolve, attempt * 1000)
        );
        continue;
      }

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(
          `TMDB request failed (${response.status}): ${errorBody}`
        );
      }

      return await response.json();
    } catch (error) {
      if (attempt === maxAttempts) {
        throw new Error(
          `TMDB request failed after ${maxAttempts} attempts: ${
            error instanceof Error ? error.message : String(error)
          }`
        );
      }

      await new Promise((resolve) =>
        setTimeout(resolve, attempt * 1000)
      );
    }
  }

  throw new Error("TMDB request could not be completed.");
}

// Popular and trending content
export async function getPopularMovies() {
  const data = await tmdbRequest(
    "/movie/popular?language=en-US&page=1"
  );
  return data.results;
}

export async function getTrendingMovies() {
  const data = await tmdbRequest("/trending/movie/week");
  return data.results;
}

export async function getPopularTVShows() {
  const data = await tmdbRequest(
    "/tv/popular?language=en-US&page=1"
  );
  return data.results;
}

export async function getTrendingTVShows() {
  const data = await tmdbRequest("/trending/tv/week");
  return data.results;
}

export async function getTrendingAll() {
  const data = await tmdbRequest("/trending/all/week");
  return data.results;
}

// Search movies, TV shows and people
export async function searchTMDB(query: string) {
  if (!query.trim()) return [];

  const params = new URLSearchParams({
    query: query.trim(),
    include_adult: "false",
    language: "en-US",
    page: "1",
  });

  const data = await tmdbRequest(`/search/multi?${params.toString()}`);
  return data.results;
}

// TV show details
export async function getTVDetails(id: string) {
  if (!/^\d+$/.test(id)) return null;

  return tmdbRequest(
    `/tv/${id}?language=en-US&append_to_response=credits,videos`
  );
}

// Discover movies and TV shows
export async function discoverTMDB({
  type = "movie",
  genre = "",
  sort = "popularity.desc",
  page = 1,
}: {
  type?: "movie" | "tv";
  genre?: string;
  sort?: string;
  page?: number;
}) {
  const safeType = type === "tv" ? "tv" : "movie";

  const safePage = Math.max(1, Math.floor(Number(page) || 1));

  const allowedSorts = [
    "popularity.desc",
    "popularity.asc",
    "vote_average.desc",
    "vote_average.asc",
    "release_date.desc",
    "release_date.asc",
    "first_air_date.desc",
    "first_air_date.asc",
    "revenue.desc",
    "revenue.asc",
  ];

  const safeSort = allowedSorts.includes(sort)
    ? sort
    : "popularity.desc";

  const params = new URLSearchParams({
    language: "en-US",
    sort_by: safeSort,
    page: String(safePage),
  });

  if (genre && /^\d+$/.test(genre)) {
    params.set("with_genres", genre);
  }

  const data = await tmdbRequest(
    `/discover/${safeType}?${params.toString()}`
  );

  return data.results;
}

// Movie and TV genres
export async function getGenres(type: "movie" | "tv" = "movie") {
  const safeType = type === "tv" ? "tv" : "movie";

  const data = await tmdbRequest(
    `/genre/${safeType}/list?language=en-US`,
    86400
  );

  return data.genres;
}
