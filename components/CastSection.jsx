import Link from 'next/link';
import ProfileImage from './ProfileImage';
import './cast.css';

// Server component. Pass the `credits.cast` array from your TMDB movie/TV details response.
export default function CastSection({ cast = [], limit = 12 }) {
  if (!cast.length) return <section><h2>Cast</h2><p className="pf-muted">No cast information available.</p></section>;
  return (
    <section aria-labelledby="cast-h">
      <h2 id="cast-h">Cast</h2>
      <ul className="cast-row">
        {cast.slice(0, limit).map((p) => (
          <li key={p.credit_id || p.id}>
            <Link href={`/person/${p.id}`} className="cast-card">
              <ProfileImage path={p.profile_path} name={p.name} size={96} />
              <span className="cast-name">{p.name}</span>
              {p.character && <span className="pf-muted">{p.character}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
