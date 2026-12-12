
import WatchlistButton from "@/components/WatchlistButton";
import BackButton from "@/components/BackButton";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTVDetails } from "@/lib/tmdb";

type TVDetails = {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  vote_average: number;
  number_of_seasons: number;
  number_of_episodes: number;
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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  try {
    const show = await getTVDetails(id);
    return { title: `${show.name} · CineScope` };
  } catch {
    return { title: "TV Show · CineScope" };
  }
}

export default async function TVDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!/^\d+$/.test(id)) notFound();

  let show: TVDetails;

  try {
    const result = await getTVDetails(id);
    if (!result) notFound();
    show = result;
  } catch {
    notFound();
  }

  const trailer =
    show.videos?.results?.find(
      (video) =>
        video.site === "YouTube" &&
        video.type === "Trailer" &&
        video.official
    ) ??
    show.videos?.results?.find(
      (video) =>
        video.site === "YouTube" &&
        video.type === "Trailer"
    );

  return (
    <main className="min-h-screen bg-[#08090d] text-white">

      {/* TOP NAVIGATION */}
      <nav className="border-b border-white/10 bg-[#08090d]/95 px-5 py-4 backdrop-blur-xl md:px-12">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <Link href="/" className="text-xl font-black md:text-2xl">
            Cine<span className="text-amber-400">Scope</span>
          </Link>

          <Link
            href="/watchlist"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-amber-400/50 bg-[#11141c] px-4 py-2 text-sm font-bold text-amber-400 transition hover:bg-amber-400 hover:text-black"
          >
            ♡ My Watchlist
          </Link>
        </div>
      </nav>

      {/* BACKDROP */}
      <section
        className="relative flex min-h-[480px] items-end bg-cover bg-center md:min-h-[600px]"
        style={{
          backgroundImage: show.backdrop_path
            ? `linear-gradient(0deg,#08090d 0%,rgba(8,9,13,.35) 100%),url(https://image.tmdb.org/t/p/original${show.backdrop_path})`
            : "linear-gradient(120deg,#111827,#08090d)",
        }}
      >
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-5 pb-12 md:flex-row md:items-end md:px-12">

          {/* POSTER */}
          {show.poster_path ? (
            <Image
              src={`https://image.tmdb.org/t/p/w500${show.poster_path}`}
              alt={show.name}
              width={500}
              height={750}
              className="w-40 rounded-xl shadow-2xl md:w-60"
            />
          ) : (
            <div className="flex aspect-[2/3] w-40 items-center justify-center rounded-xl bg-[#171b25] text-sm text-gray-400 md:w-60">
              No poster available
            </div>
          )}

          {/* SHOW DETAILS */}
          <div className="max-w-3xl">
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-amber-400">
              TV Series
            </p>

            <h1 className="text-4xl font-black md:text-6xl">
              {show.name}
            </h1>

            <p className="mt-4 text-sm text-gray-300">
              {show.first_air_date?.slice(0, 4) || "Release date unknown"}
              {" · "}
              {show.number_of_seasons} Seasons
              {" · "}
              {show.number_of_episodes} Episodes
            </p>

            <p className="mt-4 text-lg font-bold text-amber-400">
              ★ {show.vote_average?.toFixed(1) || "N/A"} / 10
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {show.genres?.map((genre) => (
                <span
                  key={genre.id}
                  className="rounded-full border border-white/20 px-4 py-2 text-xs text-gray-300"
                >
                  {genre.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* OVERVIEW */}
      <section className="mx-auto max-w-7xl px-5 py-10 md:px-12 md:py-12">

        {/* BACK AND WATCHLIST BUTTONS */}
        <div className="mb-10 flex flex-wrap gap-3">
          <BackButton />

          <Link
            href="/watchlist"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-amber-400/50 bg-[#11141c] px-5 py-3 text-sm font-bold text-amber-400 transition hover:bg-amber-400 hover:text-black"
          >
            ♡ My Watchlist
          </Link>
        </div>

        <h2 className="text-2xl font-bold">Overview</h2>

        <p className="mt-4 max-w-4xl leading-8 text-gray-300">
          {show.overview || "No overview available."}
        </p>

        {/* WATCHLIST BUTTON */}
        <div className="mt-6">
          <WatchlistButton
            item={{
              id: show.id,
              title: show.name,
              poster_path: show.poster_path,
              media_type: "tv",
            }}
          />
        </div>

        {/* TV TRAILER */}
        <div className="mt-14">
          <h2 className="mb-6 text-2xl font-bold">Official Trailer</h2>

          {trailer ? (
            <>
              <div className="aspect-video max-w-5xl overflow-hidden rounded-2xl border border-white/10 bg-[#11141c]">
                <iframe
                  className="h-full w-full"
                  src={`https://www.youtube-nocookie.com/embed/${trailer.key}`}
                  title={`${show.name} Official Trailer`}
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
            <div className="max-w-5xl rounded-xl border border-white/10 bg-[#11141c] p-8 text-center text-gray-400">
              No trailer is currently available for this TV show.
            </div>
          )}
        </div>

        {/* CAST */}
        <h2 className="mb-6 mt-14 text-2xl font-bold">Top Cast</h2>

        {show.credits?.cast?.length ? (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {show.credits.cast.slice(0, 12).map((person) => (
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
                  <p className="font-bold group-hover:text-amber-400">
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
    </main>
  );
}
