
import WatchlistButton from "@/components/WatchlistButton";
import BackButton from "@/components/BackButton";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

const API_URL = "https://api.themoviedb.org/3";

type Movie = {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  runtime: number | null;
  vote_average: number;
  genres: { id: number; name: string }[];
  credits?: {
    cast: {
      id: number;
      name: string;
      character: string;
      profile_path: string | null;
    }[];
  };
  videos?: {
    results: {
      id: string;
      key: string;
      name: string;
      site: string;
      type: string;
      official: boolean;
    }[];
  };
};

async function getMovie(id: string): Promise<Movie | null> {
  const token = process.env.TMDB_READ_ACCESS_TOKEN;

  if (!token || !/^\d+$/.test(id)) return null;

  const url = `${API_URL}/movie/${id}?language=en-US&append_to_response=credits,videos`;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          accept: "application/json",
        },
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(20000),
      });

      if (response.status === 404) return null;

      if (
        (response.status === 429 || response.status >= 500) &&
        attempt < 3
      ) {
        await new Promise((resolve) =>
          setTimeout(resolve, attempt * 1000)
        );
        continue;
      }

      if (!response.ok) {
        throw new Error(
          `Unable to fetch movie details: ${response.status}`
        );
      }

      return (await response.json()) as Movie;
    } catch (error) {
      if (attempt === 3) {
        console.error("Movie details request failed:", error);
        throw error;
      }

      await new Promise((resolve) =>
        setTimeout(resolve, attempt * 1000)
      );
    }
  }

  throw new Error("Unable to load movie details.");
}

export default async function MovieDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const movie = await getMovie(id);

  if (!movie) notFound();

  const trailer =
    movie.videos?.results?.find(
      (video) =>
        video.site === "YouTube" &&
        video.type === "Trailer" &&
        video.official
    ) ??
    movie.videos?.results?.find(
      (video) =>
        video.site === "YouTube" &&
        video.type === "Trailer"
    );

  return (
    <main className="min-h-screen bg-[#080b12] text-white">
      {/* MOVIE BACKDROP */}
      <div
        className="relative min-h-[550px] bg-cover bg-center"
        style={{
          backgroundImage: movie.backdrop_path
            ? `linear-gradient(to right, #080b12 15%, rgba(8,11,18,.65)), url(https://image.tmdb.org/t/p/original${movie.backdrop_path})`
            : "linear-gradient(to right, #080b12, #172554)",
        }}
      >
        <div className="mx-auto min-h-[550px] max-w-7xl px-5 py-8 md:px-12 md:py-12">

          {/* TOP NAVIGATION */}
          <div className="mb-12 flex flex-wrap items-center justify-between gap-3">
            <BackButton />

            <Link
              href="/watchlist"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-amber-400/50 bg-black/60 px-5 py-3 text-sm font-bold text-amber-400 shadow-lg backdrop-blur-md transition hover:bg-amber-400 hover:text-black"
            >
              ♡ My Watchlist
            </Link>
          </div>

          <div className="flex min-h-[400px] flex-col justify-center">
            <div className="max-w-3xl">
              <p className="mb-3 text-sm font-bold uppercase tracking-widest text-amber-400">
                Movie details
              </p>

              <h1 className="text-4xl font-black md:text-6xl">
                {movie.title}
              </h1>

              <div className="mt-5 flex flex-wrap gap-4 text-sm text-gray-300">
                <span>
                  ★ {movie.vote_average?.toFixed(1) ?? "N/A"} / 10
                </span>
                <span>
                  {movie.release_date?.slice(0, 4) || "Release date unknown"}
                </span>
                <span>
                  {movie.runtime
                    ? `${movie.runtime} min`
                    : "Runtime unavailable"}
                </span>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {movie.genres?.map((genre) => (
                  <span
                    key={genre.id}
                    className="rounded-full border border-white/20 px-3 py-1 text-xs"
                  >
                    {genre.name}
                  </span>
                ))}
              </div>

              <h2 className="mt-9 text-xl font-bold">Overview</h2>

              <p className="mt-3 max-w-2xl leading-7 text-gray-300">
                {movie.overview || "No overview available."}
              </p>

              <div className="mt-6">
                <WatchlistButton
                  item={{
                    id: movie.id,
                    title: movie.title,
                    poster_path: movie.poster_path,
                    media_type: "movie",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MOVIE TRAILER */}
      <section className="mx-auto max-w-7xl px-5 py-12 md:px-12">
        <h2 className="mb-6 text-2xl font-bold">Official Trailer</h2>

        {trailer ? (
          <>
            <div className="aspect-video overflow-hidden rounded-2xl border border-white/10 bg-[#11141c]">
              <iframe
                className="h-full w-full"
                src={`https://www.youtube-nocookie.com/embed/${trailer.key}`}
                title={`${movie.title} Official Trailer`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>

            <p className="mt-3 text-sm text-gray-400">
              {trailer.name}
            </p>
          </>
        ) : (
          <div className="rounded-xl border border-white/10 bg-[#11141c] p-8 text-center text-gray-400">
            No trailer is currently available for this movie.
          </div>
        )}
      </section>

      {/* TOP CAST */}
      <section className="mx-auto max-w-7xl px-5 py-12 md:px-12">
        <h2 className="mb-6 text-2xl font-bold">Top Cast</h2>

        {movie.credits?.cast?.length ? (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {movie.credits.cast.slice(0, 12).map((person) => (
              <Link
                key={person.id}
                href={`/person/${person.id}`}
                className="group overflow-hidden rounded-xl bg-[#11141c]"
              >
                {person.profile_path ? (
                  <Image
                    src={`https://image.tmdb.org/t/p/w342${person.profile_path}`}
                    alt={person.name}
                    width={342}
                    height={513}
                    className="aspect-[2/3] w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex aspect-[2/3] items-center justify-center bg-[#1a1f2b] text-sm text-gray-500">
                    No image
                  </div>
                )}

                <div className="p-3">
                  <p className="font-bold transition group-hover:text-amber-400">
                    {person.name}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    {person.character || "Unknown role"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-gray-400">
            Cast information unavailable.
          </p>
        )}
      </section>

      {/* ABOUT THE MOVIE */}
      <section className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-12 md:flex-row md:px-12">
        {movie.poster_path && (
          <Image
            src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
            alt={`${movie.title} poster`}
            width={300}
            height={450}
            className="h-fit w-52 rounded-xl"
          />
        )}

        <div>
          <h2 className="text-2xl font-bold">About the movie</h2>
          <p className="mt-4 text-gray-400">
            Explore the story, rating, release date and genres of{" "}
            {movie.title}.
          </p>
        </div>
      </section>
    </main>
  );
}
