import MovieFeedback from '@/components/movie/MovieFeedback';
import MovieGridSkeleton from '@/components/movie/MovieGridSkeleton';
import WatchlistMovieCard from '@/components/watchlist/WatchlistMovieCard';
import WatchlistPagination from '@/components/watchlist/WatchlistPagination';
import styles from '@/components/watchlist/WatchlistMovieList.module.scss';

export default function WatchlistMovieList({
  currentPage,
  errorMessage,
  isLoading,
  isPageLoading,
  movies,
  onPageChange,
  onRemoveMovie,
  removingMovieIds,
  retry,
  totalCount,
  totalPages,
}) {
  return (
    <>
      {!isLoading && !isPageLoading ? <p className={styles.movieCount}>총 {totalCount}편</p> : null}
      {isLoading && movies.length === 0 ? <MovieGridSkeleton /> : null}
      {!isLoading && errorMessage && movies.length === 0 ? (
        <MovieFeedback description={errorMessage} onRetry={retry} title="영화를 불러오지 못했습니다." />
      ) : null}
      {!isLoading && !errorMessage && movies.length === 0 ? (
        <MovieFeedback description="영화 상세에서 이 목록에 영화를 추가해보세요." title="아직 저장한 영화가 없습니다." />
      ) : null}
      {movies.length > 0 ? (
        <div aria-busy={isPageLoading} className={styles.moviesArea}>
          <div className={styles.moviesGrid}>
            {movies.map((movie) => (
              <WatchlistMovieCard
                isRemoving={removingMovieIds.has(movie.tmdbMovieId)}
                key={movie.tmdbMovieId}
                movie={movie}
                onRemove={onRemoveMovie}
              />
            ))}
          </div>
          {isPageLoading ? <p className={styles.pageLoading}>다음 페이지를 불러오는 중...</p> : null}
        </div>
      ) : null}
      {errorMessage && movies.length > 0 ? (
        <div className={styles.moreFeedback} role="alert">
          <p>{errorMessage}</p><button onClick={retry} type="button">다시 시도</button>
        </div>
      ) : null}
      {!isLoading && !isPageLoading && !errorMessage && totalPages > 1 ? (
        <WatchlistPagination
          currentPage={currentPage}
          onChange={onPageChange}
          totalPages={totalPages}
        />
      ) : null}
    </>
  );
}
