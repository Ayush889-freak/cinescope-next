

export const SORTS = {
  popularity: 'Popularity',
  rating: 'Rating',
  date: 'Newest',
};

export const TYPES = {
  all: 'All',
  movie: 'Movies',
  tv: 'TV Shows',
};

export function buildFilmography(
  credits,
  { type = 'all', sort = 'popularity' } = {}
) {
  const seen = new Map();

  for (const c of credits?.cast || []) {
    const key = `${c.media_type}-${c.id}`;

    if (
      !seen.has(key) &&
      (c.media_type === 'movie' || c.media_type === 'tv')
    ) {
      seen.set(key, {
        id: c.id,
        mediaType: c.media_type,
        title: c.title || c.name || 'Untitled',
        date: c.release_date || c.first_air_date || '',
        character: c.character || '',
        rating: c.vote_count >= 10 ? c.vote_average : 0,
        popularity: c.popularity || 0,
        poster: c.poster_path || null,
        backdrop: c.backdrop_path || null,
      });
    }
  }

  const sorters = {
    popularity: (a, b) => b.popularity - a.popularity,
    rating: (a, b) => b.rating - a.rating,
    date: (a, b) => (b.date || '').localeCompare(a.date || ''),
  };

  const all = [...seen.values()].sort(
    sorters[sort] || sorters.popularity
  );

  return {
    movies: type === 'tv'
      ? []
      : all.filter((i) => i.mediaType === 'movie'),

    tv: type === 'movie'
      ? []
      : all.filter((i) => i.mediaType === 'tv'),
  };
}
