
import Link from "next/link";
import {
  getPopularMovies,
  getTrendingMovies,
  getPopularTVShows,
} from "@/lib/tmdb";

type Movie = {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
};

type TVShow = {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path?: string | null;
  first_air_date: string;
  vote_average: number;
};

function PosterCard({
  item,
  type = "movie",
}: {
  item: Movie | TVShow;
  type?: "movie" | "tv";
}) {
  const title = "title" in item ? item.title : item.name;

  const date =
    "release_date" in item
      ? item.release_date
      : item.first_air_date;

  return (
    <Link href={`/${type}/${item.id}`} className="group min-w-0">
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-[#171b25]">
        {item.poster_path ? (
          <img
            src={`https://image.tmdb.org/t/p/w500${item.poster_path}`}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-4 text-center text-gray-400">
            {title}
          </div>
        )}

        <div className="absolute bottom-3 left-3 rounded-md bg-black/80 px-3 py-1.5 text-xs font-bold text-amber-400 backdrop-blur">
          ★ {item.vote_average?.toFixed(1) || "N/A"}
        </div>
      </div>

      <div className="mt-3">
        <h3 className="text-base font-bold leading-snug text-white transition group-hover:text-amber-400">
          {title}
        </h3>

        <p className="mt-1 text-xs font-medium text-gray-400">
          {type === "movie" ? "Movie" : "TV Series"}
          {" · "}
          {date?.slice(0, 4) || "Release date unknown"}
        </p>

        <p className="mt-2 line-clamp-2 text-xs leading-5 text-gray-400">
          {item.overview || "No description available."}
        </p>
      </div>
    </Link>
  );
}

function MovieSection({
  title,
  items,
  type = "movie",
}: {
  title: string;
  items: (Movie | TVShow)[];
  type?: "movie" | "tv";
}) {
  return (
    <section className="mb-16">
      <div className="mb-7 flex items-center justify-between">
        <h2 className="text-2xl font-black text-white md:text-3xl">
          {title}
        </h2>

        <Link
          href="/discover"
          className="text-xs font-bold uppercase tracking-widest text-amber-400 transition hover:text-amber-300"
        >
          Explore more →
        </Link>
      </div>

      {items.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {items.slice(0, 12).map((item) => (
            <PosterCard
              key={`${type}-${item.id}`}
              item={item}
              type={type}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-xl bg-[#11141c] p-6 text-sm text-gray-400">
          Unable to load titles right now. Please try again later.
        </p>
      )}
    </section>
  );
}

export default async function Home() {
  const [trending, movies, shows] = await Promise.all([
    getTrendingMovies().catch(() => []),
    getPopularMovies().catch(() => []),
    getPopularTVShows().catch(() => []),
  ]);

  const featured: Movie | undefined = trending[0] || movies[0];

  return (
    <main className="min-h-screen bg-[#08090d] text-white">
      {/* NAVIGATION */}
      <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#08090d]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-12">
          <Link href="/" className="text-2xl font-black tracking-tight">
            Cine<span className="text-amber-400">Scope</span>
          </Link>

          {/* DESKTOP NAVIGATION */}
          <div className="hidden items-center gap-8 text-sm text-gray-300 md:flex">
            <Link href="/" className="text-amber-400">
              Home
            </Link>
            <Link href="/discover" className="transition hover:text-amber-400">
              Discover
            </Link>
            <Link href="/#movies" className="transition hover:text-amber-400">
              Movies
            </Link>
            <Link href="/#tv" className="transition hover:text-amber-400">
              TV Shows
            </Link>
            <Link href="/#trending" className="transition hover:text-amber-400">
              Trending
            </Link>
            <Link href="/watchlist" className="transition hover:text-amber-400">
              My Watchlist
            </Link>
          </div>

          <Link
            href="/search"
            className="rounded-full border border-amber-400/50 px-4 py-2 text-sm font-bold text-amber-400 transition hover:bg-amber-400 hover:text-black md:px-5"
          >
            Search
          </Link>
        </div>

        {/* MOBILE NAVIGATION */}
        <div className="border-t border-white/10 px-4 py-3 md:hidden">
          <div className="flex items-center justify-between gap-3 text-xs font-semibold">
            <Link
              href="/"
              className="whitespace-nowrap text-amber-400"
            >
              Home
            </Link>

            <Link
              href="/discover"
              className="whitespace-nowrap text-gray-300"
            >
              Discover
            </Link>

            <Link
              href="/#movies"
              className="whitespace-nowrap text-gray-300"
            >
              Movies
            </Link>

            <Link
              href="/#tv"
              className="whitespace-nowrap text-gray-300"
            >
              TV Shows
            </Link>

            <Link
              href="/watchlist"
              className="whitespace-nowrap rounded-full bg-amber-400 px-3 py-2 text-black"
            >
              ♡ Watchlist
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      {featured && (
        <section
          className="relative flex min-h-[540px] items-end overflow-hidden bg-cover bg-center md:min-h-[650px]"
          style={{
            backgroundImage: featured.backdrop_path
              ? `linear-gradient(90deg, #08090d 0%, rgba(8,9,13,.85) 40%, rgba(8,9,13,.2) 100%), linear-gradient(0deg, #08090d 0%, transparent 65%), url(https://image.tmdb.org/t/p/original${featured.backdrop_path})`
              : "linear-gradient(120deg, #111827, #08090d)",
          }}
        >
          <div className="relative z-10 max-w-7xl px-6 pb-20 md:px-12">
            <p className="mb-5 text-xs font-black uppercase tracking-[0.35em] text-amber-400">
              <span className="mr-2">●</span>
              Trending this week
            </p>

            <h1 className="max-w-3xl text-5xl font-black leading-tight md:text-7xl">
              {featured.title}
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-gray-300 md:text-base">
              {featured.overview ||
                "Discover your next favourite story on CineScope."}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                href={`/movie/${featured.id}`}
                className="rounded-lg bg-amber-400 px-7 py-3 font-bold text-black transition hover:bg-amber-300"
              >
                Explore Movie →
              </Link>

              <span className="text-sm font-bold text-amber-400">
                ★ {featured.vote_average?.toFixed(1) || "N/A"} / 10
              </span>
            </div>
          </div>
        </section>
      )}

      {/* CONTENT */}
      <div className="mx-auto max-w-7xl px-6 py-14 md:px-12">
        <div id="trending">
          <MovieSection
            title="Trending Movies"
            items={trending}
            type="movie"
          />
        </div>

        <div id="movies">
          <MovieSection
            title="Popular Movies"
            items={movies}
            type="movie"
          />
        </div>

        <div id="tv">
          <MovieSection
            title="Popular TV Shows"
            items={shows}
            type="tv"
          />
        </div>
      </div>

      {/* FOOTER */}
      <footer className="border-t border-white/10 px-6 py-10 text-center text-sm text-gray-500">
        <p className="text-xl font-black text-white">
          Cine<span className="text-amber-400">Scope</span>
        </p>

        <p className="mt-3">
          Discover your next favourite story.
        </p>

        <p className="mt-2">
          Movie data provided by TMDB.
        </p>
      </footer>
    </main>
  );
}
