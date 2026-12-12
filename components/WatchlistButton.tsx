
"use client";

import { useEffect, useState } from "react";

type WatchlistItem = {
  id: number;
  title: string;
  poster_path: string | null;
  media_type: "movie" | "tv";
};

const STORAGE_KEY = "cinescope-watchlist";

export default function WatchlistButton({
  item,
}: {
  item: WatchlistItem;
}) {
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const list = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
      ) as WatchlistItem[];

      setSaved(
        list.some(
          (entry) =>
            entry.id === item.id &&
            entry.media_type === item.media_type
        )
      );
    } catch {
      setSaved(false);
    }

    setReady(true);
  }, [item.id, item.media_type]);

  function toggleWatchlist() {
    try {
      const list = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
      ) as WatchlistItem[];

      const exists = list.some(
        (entry) =>
          entry.id === item.id &&
          entry.media_type === item.media_type
      );

      const updated = exists
        ? list.filter(
            (entry) =>
              !(entry.id === item.id &&
                entry.media_type === item.media_type)
          )
        : [...list, item];

      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setSaved(!exists);
    } catch {
      alert("Unable to update your watchlist.");
    }
  }

  return (
    <button
      onClick={toggleWatchlist}
      disabled={!ready}
      className={`mt-6 rounded-lg border px-6 py-3 font-bold transition ${
        saved
          ? "border-amber-400 bg-amber-400 text-black"
          : "border-amber-400 text-amber-400 hover:bg-amber-400 hover:text-black"
      }`}
    >
      {saved ? "✓ Added to Watchlist" : "+ Add to Watchlist"}
    </button>
  );
}
