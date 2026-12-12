
import Link from "next/link";
import { discoverTMDB, getGenres } from "@/lib/tmdb";

type Genre = {
  id: number;
  name: string;
};

type Result = {
  id: number;
  title?: string;
  name?: string;
  poster_path: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
};

const SORT_OPTIONS = [
  { value: "popularity.desc", label: "Most Popular" },
  { value: "vote_average.desc", label: "Highest Rated" },
  { value: "primary_release_date.desc", label: "Newest First" },
];

export default async function DiscoverPage({
  searchParams,
}: {
  searchParams: Promise<{
    type?: string;
    genre?: string;
    sort?: string;
    page?: string;
  }>;
}) {
  const params = await searchParams;

  const type = params.type === "tv" ? "tv" : "movie";
  const sort = SORT_OPTIONS.some((option) => option.value === params.sort)
    ? params.sort!
    : "popularity.desc";

  const requestedPage = Number(params.page || "1");
  const page = Number.isInteger(requestedPage)
    ? Math.min(500, Math.max(1, requestedPage))
    : 1;

  const [genres, results] = await Promise.all([
    getGenres(type),
    discoverTMDB({
      type,
      genre: params.genre || "",
      sort,
      page,
    }),
  ]);

  const selectedGenre = genres.some(
    (genre: Genre) => String(genre.id) === params.genre
  )
    ? params.genre!
    : "";

  const query = (next: Record<string, string>) => {
    const values = {
      type,
      genre: selectedGenre,
      sort,
      page: String(page),
      ...next,
    };

    const search = new URLSearchParams();

    Object.entries(values).forEach(([key, value]) => {
      if (value) search.set(key, value);
    });

    return `/discover?${search.toString()}`;
  };

  return (
    <main className="min-h-screen bg-[#08090d] px-6 py-12 text-white md:px-12">
      <div className="mx-auto max-w-7xl">

        <Link href="/" className="text-2xl font-black">
          Cine<span className="text-amber-400">Scope</span>
        </Link>

        <div className="mt-12">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-amber-400">
            Explore the collection
          </p>
          <h1 className="mt-3 text-4xl font-black md:text-6xl">
            Discover <span className="text-amber-400">something new.</span>
          </h1>
          <p className="mt-4 text-gray-400">
            Find your next favourite movie or TV show.
          </p>
        </div>

        {/* FILTERS */}
        <div className="mt-10 rounded-2xl border border-white/10 bg-[#11141c] p-5">
          <form action="/discover" method="GET" className="grid gap-5 md:grid-cols-3">

            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Content type
              </label>
              <select
                name="type"
                defaultValue={type}
                className="w-full rounded-lg border border-white/10 bg-[#08090d] p-3 text-white"
              >
                <option value="movie">Movies</option>
                <option value="tv">TV Shows</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Genre
              </label>
              <select
                name="genre"
                defaultValue={selectedGenre}
                className="w-full rounded-lg border border-white/10 bg-[#08090d] p-3 text-white"
              >
                <option value="">All Genres</option>
                {genres.map((genre: Genre) => (
                  <option key={genre.id} value={genre.id}>
                    {genre.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Sort by
              </label>
              <select
                name="sort"
                defaultValue={sort}
                className="w-full rounded-lg border border-white/10 bg-[#08090d] p-3 text-white"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="rounded-lg bg-amber-400 px-6 py-3 font-bold text-black transition hover:bg-amber-300 md:col-span-3"
            >
              Apply Filters
            </button>
          </form>
        </div>

        {/* RESULTS */}
        <div className="mb-7 mt-12 flex items-center justify-between">
          <h2 className="text-2xl font-bold">
            {type === "movie" ? "Movies" : "TV Shows"}
          </h2>
          <span className="text-sm text-gray-400">
            Page {page}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {(results as Result[]).map((item) => {
            const title = item.title || item.name || "Untitled";
            const date = item.release_date || item.first_air_date;

            return (
              <Link
                key={item.id}
                href={`/${type}/${item.id}`}
                className="group min-w-0"
              >
                <div className="aspect-[2/3] overflow-hidden rounded-xl bg-[#171b25]">
                  {item.poster_path ? (
                    <img
                      src={`https://image.tmdb.org/t/p/w500${item.poster_path}`}
                      alt={title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center p-3 text-center text-gray-500">
                      {title}
                    </div>
                  )}
                </div>

                <h3 className="mt-3 truncate font-bold group-hover:text-amber-400">
                  {title}
                </h3>

                <p className="mt-1 text-xs text-gray-400">
                  {date?.slice(0, 4) || "TBA"}
                </p>

                <p className="mt-1 text-sm text-amber-400">
                  ★ {item.vote_average?.toFixed(1) || "N/A"}
                </p>
              </Link>
            );
          })}
        </div>

        {/* PAGINATION */}
        <div className="mt-12 flex items-center justify-center gap-4">
          <Link
            href={query({ page: String(Math.max(1, page - 1)) })}
            className={`rounded-lg border border-white/10 px-5 py-3 ${
              page === 1 ? "pointer-events-none opacity-40" : "hover:border-amber-400"
            }`}
          >
            ← Previous
          </Link>

          <Link
            href={query({ page: String(page + 1) })}
            className="rounded-lg bg-amber-400 px-5 py-3 font-bold text-black hover:bg-amber-300"
          >
            Next →
          </Link>
        </div>

      </div>
    </main>
  );
}
