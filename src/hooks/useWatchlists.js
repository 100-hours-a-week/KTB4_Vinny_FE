import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createWatchlist,
  deleteWatchlist,
  getWatchlists,
  updateWatchlist,
} from '@/api/watchlists';
import { useAuth } from '@/context/auth-context';
import { queryKeys } from '@/query/queryKeys';

const WATCHLISTS_STALE_TIME = 5 * 60 * 1000;

export default function useWatchlists({ enabled = true } = {}) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const userKey = user?.email ?? '';
  const watchlistsQueryKey = useMemo(
    () => queryKeys.watchlists(userKey),
    [userKey],
  );
  const {
    data,
    error,
    isLoading,
    refetch,
  } = useQuery({
    enabled: enabled && Boolean(userKey),
    queryFn: ({ signal }) => getWatchlists({ signal }),
    queryKey: watchlistsQueryKey,
    retry: false,
    staleTime: WATCHLISTS_STALE_TIME,
  });

  const { mutateAsync: create } = useMutation({
    mutationFn: (name) => createWatchlist(name),
    onSuccess: (created) => {
      queryClient.setQueryData(watchlistsQueryKey, (current) => (
        current
          ? { watchlists: [...current.watchlists, created] }
          : current
      ));
    },
  });

  const { mutateAsync: update } = useMutation({
    mutationFn: ({ name, watchlistId }) => updateWatchlist(watchlistId, name),
    onSuccess: (updated, { watchlistId }) => {
      queryClient.setQueryData(watchlistsQueryKey, (current) => (
        current
          ? {
            watchlists: current.watchlists.map((watchlist) => (
              watchlist.watchlistId === watchlistId ? updated : watchlist
            )),
          }
          : current
      ));
    },
  });

  const { mutateAsync: remove } = useMutation({
    mutationFn: (watchlistId) => deleteWatchlist(watchlistId),
    onSuccess: (_, watchlistId) => {
      queryClient.setQueryData(watchlistsQueryKey, (current) => (
        current
          ? {
            watchlists: current.watchlists.filter(
              (watchlist) => watchlist.watchlistId !== watchlistId,
            ),
          }
          : current
      ));
      queryClient.removeQueries({
        queryKey: queryKeys.watchlistMovies(userKey, watchlistId),
      });
    },
  });

  return {
    create,
    errorMessage: error?.message || '',
    isLoading,
    remove,
    retry: refetch,
    update,
    watchlists: data?.watchlists ?? [],
  };
}
