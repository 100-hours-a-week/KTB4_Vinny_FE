import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  addMovieToWatchlist,
  removeMovieFromWatchlist,
} from '@/api/watchlists';
import { useAuth } from '@/context/auth-context';
import { queryKeys } from '@/query/queryKeys';

export default function useWatchlistMovieMutations() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const userKey = user?.email ?? '';

  const invalidateWatchlistMovies = (watchlistId) => (
    queryClient.invalidateQueries({
      queryKey: queryKeys.watchlistMovies(userKey, watchlistId),
    })
  );

  const { mutateAsync: addMovie } = useMutation({
    mutationFn: ({ tmdbMovieId, watchlistId }) => (
      addMovieToWatchlist(watchlistId, tmdbMovieId)
    ),
    onSuccess: (_, { watchlistId }) => invalidateWatchlistMovies(watchlistId),
  });

  const { mutateAsync: removeMovie } = useMutation({
    mutationFn: ({ tmdbMovieId, watchlistId }) => (
      removeMovieFromWatchlist(watchlistId, tmdbMovieId)
    ),
    onMutate: async ({ tmdbMovieId, watchlistId }) => {
      const moviesQueryKey = queryKeys.watchlistMovies(userKey, watchlistId);

      await queryClient.cancelQueries({ queryKey: moviesQueryKey });

      const previousPages = queryClient.getQueriesData({
        queryKey: moviesQueryKey,
      });

      queryClient.setQueriesData({ queryKey: moviesQueryKey }, (current) => (
        current
          ? {
            ...current,
            movies: current.movies.filter(
              (movie) => movie.tmdbMovieId !== tmdbMovieId,
            ),
            totalCount: Math.max(0, current.totalCount - 1),
          }
          : current
      ));

      return { previousPages };
    },
    onError: (_, __, context) => {
      context?.previousPages.forEach(([queryKey, data]) => {
        if (queryClient.getQueryState(queryKey)) {
          queryClient.setQueryData(queryKey, data);
        }
      });
    },
    onSettled: (_, __, { watchlistId }) => (
      invalidateWatchlistMovies(watchlistId)
    ),
  });

  return { addMovie, removeMovie };
}
