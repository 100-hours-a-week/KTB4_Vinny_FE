import { useQuery } from '@tanstack/react-query';
import { getWatchlistMovies } from '@/api/watchlists';
import { useAuth } from '@/context/auth-context';
import { hasQueryKeyPrefix, queryKeys } from '@/query/queryKeys';

export const WATCHLIST_MOVIES_PER_PAGE = 8;
const WATCHLIST_MOVIES_STALE_TIME = 5 * 60 * 1000;

export default function useWatchlistMovies(watchlistId, page) {
  const { user } = useAuth();
  const userKey = user?.email ?? '';
  const watchlistMoviesQueryKey = queryKeys.watchlistMovies(
    userKey,
    watchlistId,
  );
  const {
    data,
    error,
    isFetching,
    isLoading,
    isPlaceholderData,
    refetch,
  } = useQuery({
    enabled: Boolean(userKey && watchlistId),
    placeholderData: (previousData, previousQuery) => (
      hasQueryKeyPrefix(previousQuery?.queryKey, watchlistMoviesQueryKey)
        ? previousData
        : undefined
    ),
    queryFn: ({ signal }) => getWatchlistMovies(
      watchlistId,
      page,
      WATCHLIST_MOVIES_PER_PAGE,
      { signal },
    ),
    queryKey: queryKeys.watchlistMoviePage(
      userKey,
      watchlistId,
      page,
      WATCHLIST_MOVIES_PER_PAGE,
    ),
    retry: false,
    staleTime: WATCHLIST_MOVIES_STALE_TIME,
  });

  return {
    errorMessage: error?.message || '',
    isLoading,
    isPageLoading: isFetching && isPlaceholderData,
    movies: data?.movies ?? [],
    retry: refetch,
    totalCount: data?.totalCount ?? 0,
  };
}
