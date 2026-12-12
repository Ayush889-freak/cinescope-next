
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type WatchlistItem = {
  id: number;
  title: string;
  poster_path: string | null;
  media_type: "movie" | "tv";
};

const STORAGE_KEY = "cinescope-watchlist";

export default function WatchlistPage() {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
      );

      setItems(Array.isArray(saved) ? saved : []);
    } catch {
      setItems([]);
    }

    setReady(true);
  }, []);

  function removeItem(item: WatchlistItem) {
    const updated = items.filter(
      (entry) =>
        !(entry.id === item.id &&
          entry.media_type === item.media_type)
    );

    setItems(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }

  return (
    <main className="min-h-screen bg-[#08090d] px-6 py-12 text-white md:px-12">
      <div className="mx-auto max-w-7xl">

        <Link href="/" className="text-2xl font-black">
          Cine<span className="text-amber-400">Scope</span>
        </Link>

        <div className="mb-10 mt-14">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-amber-400">
            Your personal collection
          </p>

          <h1 className="mt-3 text-4xl font-black md:text-5xl">
            My Watchlist
          </h1>

          <p className="mt-3 text-gray-400">
            All the movies and shows you want to watch.
          </p>
        </div>

        {!ready ? (
          <p className="text-gray-400">Loading your watchlist...</p>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#11141c] px-6 py-16 text-center">
            <p className="text-5xl">🎬</p>
            <h2 className="mt-5 text-2xl font-bold">
              Your watchlist is empty
            </h2>
            <p className="mt-3 text-gray-400">
              Explore CineScope and save movies or TV shows you like.
            </p>

            <Link
              href="/discover"
              className="mt-7 inline-block rounded-lg bg-amber-400 px-6 py-3 font-bold text-black hover:bg-amber-300"
            >
              Discover Titles →
            </Link>
          </div>
        ) : (
          <>
            <p className="mb-6 text-sm text-gray-400">
              {items.length} saved {items.length === 1 ? "title" : "titles"}
            </p>

            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {items.map((item) => (
                <div
                  key={`${item.media_type}-${item.id}`}
                  className="group min-w-0"
                >
                  <Link href={`/${item.media_type}/${item.id}`}>
                    <div className="aspect-[2/3] overflow-hidden rounded-xl bg-[#171b25]">
                      {item.poster_path ? (
                        <img
                          src={`https://image.tmdb.org/t/p/w500${item.poster_path}`}
                          alt={item.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center p-3 text-center text-gray-500">
                          {item.title}
                        </div>
                      )}
                    </div>

                    <h3 className="mt-3 truncate font-bold group-hover:text-amber-400">
                      {item.title}
                    </h3>
                  </Link>

                  <p className="mt-1 text-xs uppercase text-gray-500">
                    {item.media_type === "movie" ? "Movie" : "TV Show"}
                  </p>

                  <button
                    onClick={() => removeItem(item)}
                    className="mt-3 text-xs font-bold text-red-400 hover:text-red-300"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
