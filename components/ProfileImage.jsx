import Image from 'next/image';
import { imageUrl } from '@/lib/tmdbPerson';

// Round TMDB profile photo, or an initial placeholder when TMDB has no photo.
export default function ProfileImage({ path, name, size = 120, tmdbSize = 'w185', priority = false }) {
  const src = imageUrl(path, tmdbSize);
  if (!src) {
    return <div className="pf-photo pf-fallback" style={{ width: size, height: size }} aria-hidden="true">{name?.[0] || '?'}</div>;
  }
  return <Image className="pf-photo" src={src} alt={name} width={size} height={size} priority={priority} sizes={`${size}px`} />;
}
