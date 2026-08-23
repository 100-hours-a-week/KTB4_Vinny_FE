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
    onSuccess: (_, { watchlistId }) => invalidateWatchlistMovies(watchlistId),
  });

  return { addMovie, removeMovie };
}
