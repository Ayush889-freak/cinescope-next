import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPerson } from '@/lib/tmdbPerson';
import FilmPoster from '@/components/filmposter';
import { buildFilmography, SORTS, TYPES } from '@/utils/filmography';
import ProfileImage from '@/components/ProfileImage';
import './person.css';

// In Next 15/16, params and searchParams are Promises and must be awaited.
export async function generateMetadata({ params }) {
  const { id } = await params;
  const person = await getPerson(id).catch(() => null);
  return { title: person ? `${person.name} · CineScope` : 'Person not found · CineScope' };
}

const formatDate = (d) => (d ? new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : null);

// Filtering and sorting live in the URL (?type=&sort=), so the page stays a server component
// and every filtered view is shareable.
function FilterBar({ id, type, sort }) {
  const href = (t, s) => `/person/${id}?type=${t}&sort=${s}`;
  return (
    <nav className="film-bar" aria-label="Filmography filters">
      <div role="group" aria-label="Show">{Object.entries(TYPES).map(([k, label]) => (
        <Link key={k} href={href(k, sort)} aria-current={type === k} scroll={false}>{label}</Link>))}</div>
      <div role="group" aria-label="Sort by">{Object.entries(SORTS).map(([k, label]) => (
        <Link key={k} href={href(type, k)} aria-current={sort === k} scroll={false}>{label}</Link>))}</div>
    </nav>
  );
}


function FilmSection({ title, items }) {
  if (!items.length) return null;

  return (
    <section aria-label={title}>
      <h2>
        {title} <span className="pf-muted">({items.length})</span>
      </h2>

      <ul className="film-grid">
        {items.map((i) => (
          <li key={`${i.mediaType}-${i.id}`}>
            <Link
              href={`/${i.mediaType}/${i.id}`}
              className="film-card"
            >
              <FilmPoster
                posterPath={i.poster}
                backdropPath={i.backdrop}
                title={i.title}
              />

              <b>{i.title}</b>

              <span className="pf-muted">
                {i.date ? i.date.slice(0, 4) : 'TBA'}
                {i.character ? ` · ${i.character}` : ''}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}


export default async function PersonPage({ params, searchParams }) {
  const { id } = await params;
  const q = await searchParams;
  // Object.hasOwn (not `in`) so values like ?type=constructor fall back to the default.
  const type = Object.hasOwn(TYPES, q.type) ? q.type : 'all';
  const sort = Object.hasOwn(SORTS, q.sort) ? q.sort : 'popularity';

  const person = await getPerson(id); // throws on API failure → app/person/[id]/error.jsx
  if (!person) notFound();
  const { movies, tv } = buildFilmography(person.combined_credits, { type, sort });

  return (
    <div className="page">
      <header className="person-head">
        <ProfileImage path={person.profile_path} name={person.name} size={220} tmdbSize="h632" priority />
        <div>
          <h1>{person.name}</h1>
          <dl className="person-facts">
            <div><dt>Known for</dt><dd>{person.known_for_department || '—'}</dd></div>
            <div><dt>Born</dt><dd>{formatDate(person.birthday) || '—'}</dd></div>
            {person.deathday && <div><dt>Died</dt><dd>{formatDate(person.deathday)}</dd></div>}
            <div><dt>Place of birth</dt><dd>{person.place_of_birth || '—'}</dd></div>
          </dl>
          <h2>Biography</h2>
          <p className="person-bio">{person.biography || 'No biography available from TMDB.'}</p>
        </div>
      </header>
      <h2>Filmography</h2>
      <FilterBar id={id} type={type} sort={sort} />
      {movies.length + tv.length === 0 && <p className="pf-muted">No credits found for this filter.</p>}
      <FilmSection title="Movies" items={movies} />
      <FilmSection title="TV Shows" items={tv} />
    </div>
  );
}
