import { useEffect, useState } from 'react';
import { getWatchlistMovies } from '@/api/watchlists';

export const WATCHLIST_MOVIES_PER_PAGE = 8;

export default function useWatchlistMovies(watchlistId, page) {
  const [movies, setMovies] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!watchlistId) {
      setMovies([]);
      setTotalCount(0);
      setErrorMessage('');
      return undefined;
    }

    const controller = new AbortController();

    async function load() {
      setIsLoading(true);
      setErrorMessage('');

      try {
        const data = await getWatchlistMovies(
          watchlistId,
          page,
          WATCHLIST_MOVIES_PER_PAGE,
          { signal: controller.signal },
        );
        setMovies(data.movies);
        setTotalCount(data.totalCount);
      } catch (error) {
        if (error.name !== 'AbortError') {
          setErrorMessage(error.message || '영화를 불러오지 못했습니다.');
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, [page, retryCount, watchlistId]);

  return {
    errorMessage,
    isLoading,
    movies,
    reload: () => setRetryCount((count) => count + 1),
    retry: () => setRetryCount((count) => count + 1),
    totalCount,
  };
}
