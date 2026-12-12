
import Link from "next/link";
import { searchTMDB } from "@/lib/tmdb";

type Result = {
  id: number;
  media_type: "movie" | "tv" | "person";
  title?: string;
  name?: string;
  poster_path?: string | null;
  profile_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  known_for_department?: string;
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const query = params.q?.trim() || "";

  let results: Result[] = [];
  let hasError = false;

  if (query) {
    try {
      results = await searchTMDB(query);
    } catch (error) {
      console.error("Search failed:", error);
      hasError = true;
    }
  }

  return (
    <main className="min-h-screen bg-[#08090d] px-6 py-12 text-white md:px-12">
      <div className="mx-auto max-w-7xl">

        <Link href="/" className="text-2xl font-black">
          Cine<span className="text-amber-400">Scope</span>
        </Link>

        <h1 className="mt-12 text-4xl font-black md:text-5xl">
          Find your next <span className="text-amber-400">favourite.</span>
        </h1>

        <p className="mt-3 text-gray-400">
          Search movies, TV shows and actors.
        </p>

        <form action="/search" method="GET" className="mt-8 flex max-w-2xl gap-3">
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search movies, shows, actors..."
            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#151923] px-5 py-4 text-white outline-none focus:border-amber-400"
          />

          <button
            type="submit"
            className="rounded-xl bg-amber-400 px-6 font-bold text-black hover:bg-amber-300"
          >
            Search
          </button>
        </form>

        {query && (
          <h2 className="mb-6 mt-12 text-2xl font-bold">
            Results for "{query}"
          </h2>
        )}

        {hasError && (
          <p className="text-red-400">
            Search failed. Please try again.
          </p>
        )}

        {query && !hasError && results.length === 0 && (
          <p className="mt-8 text-gray-400">
            No results found. Try another search.
          </p>
        )}

        <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {results.map((item) => {
            const title = item.title || item.name || "Untitled";
            const image =
              item.media_type === "person"
                ? item.profile_path
                : item.poster_path;

            const href =
              item.media_type === "person"
                ? `/person/${item.id}`
                : `/${item.media_type}/${item.id}`;

            return (
              <Link href={href} key={`${item.media_type}-${item.id}`} className="group">
                <div className="aspect-[2/3] overflow-hidden rounded-xl bg-[#171b25]">
                  {image ? (
                    <img
                      src={`https://image.tmdb.org/t/p/w500${image}`}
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
                  {item.media_type === "person"
                    ? item.known_for_department || "Person"
                    : item.media_type === "tv"
                      ? "TV Show"
                      : "Movie"}
                  {" · "}
                  {item.media_type === "person"
                    ? ""
                    : item.release_date?.slice(0, 4) ||
                      item.first_air_date?.slice(0, 4) ||
                      "TBA"}
                </p>

                {item.media_type !== "person" && (
                  <p className="mt-1 text-sm text-amber-400">
                    ★ {item.vote_average?.toFixed(1) || "N/A"}
                  </p>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </main>
  );
}
