
'use client';

import { useState } from 'react';
import Image from 'next/image';

export default function FilmPoster({ posterPath, backdropPath, title }) {
  const posterUrl = posterPath
    ? `https://image.tmdb.org/t/p/w342${posterPath}`
    : null;

  const backdropUrl = backdropPath
    ? `https://image.tmdb.org/t/p/w780${backdropPath}`
    : null;

  const [src, setSrc] = useState(posterUrl || backdropUrl);
  const [failed, setFailed] = useState(false);

  function handleError() {
    if (src === posterUrl && backdropUrl && backdropUrl !== posterUrl) {
      setSrc(backdropUrl);
    } else {
      setFailed(true);
    }
  }

  if (!src || failed) {
    return (
      <div className="film-placeholder">
        <span className="placeholder-brand">CINESCOPE</span>
        <span className="placeholder-icon">▶</span>
        <strong>{title}</strong>
        <span className="placeholder-caption">MOVIE COLLECTION</span>
      </div>
    );
  }

  return (
    <div className="film-poster">
      <Image
        src={src}
        alt={`${title} poster`}
        width={342}
        height={513}
        sizes="(max-width:600px) 45vw, 160px"
        onError={handleError}
      />
    </div>
  );
}
