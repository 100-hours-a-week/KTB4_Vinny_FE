import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getMovieImageUrl } from '@/utils/image';
import styles from '@/components/watchlist/WatchlistMovieCard.module.scss';

export default function WatchlistMovieCard({ isRemoving, movie, onRemove }) {
  const [hasImageError, setHasImageError] = useState(false);
  const posterUrl = getMovieImageUrl(movie.posterPath, 'w500');

  return (
    <article className={styles.card}>
      <Link className={styles.link} to={`/movies/${movie.tmdbMovieId}`}>
        <div className={styles.posterFrame}>
          {posterUrl && !hasImageError ? (
            <img
              alt={`${movie.title} 포스터`}
              loading="lazy"
              onError={() => setHasImageError(true)}
              src={posterUrl}
            />
          ) : <div className={styles.fallback}>CINEON</div>}
        </div>
        <div className={styles.info}>
          <h3>{movie.title}</h3>
          <span aria-label={`TMDB 평점 ${movie.rating.toFixed(1)}점`}>★ {movie.rating.toFixed(1)}</span>
        </div>
      </Link>
      <button
        aria-label={`${movie.title}을 워치리스트에서 제거`}
        disabled={isRemoving}
        onClick={() => onRemove(movie)}
        type="button"
      >
        {isRemoving ? '제거 중...' : '목록에서 제거'}
      </button>
    </article>
  );
}
