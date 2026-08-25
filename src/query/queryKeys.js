export const queryKeys = {
  users: ['users'],
  user: (userKey) => [...queryKeys.users, userKey],
  watchlists: (userKey) => [...queryKeys.user(userKey), 'watchlists'],
  watchlistMovies: (userKey, watchlistId) => [
    ...queryKeys.watchlists(userKey),
    watchlistId,
    'movies',
  ],
  watchlistMoviePage: (userKey, watchlistId, page, limit) => [
    ...queryKeys.watchlistMovies(userKey, watchlistId),
    { limit, page },
  ],
};

export function hasQueryKeyPrefix(queryKey, prefix) {
  return prefix.every((part, index) => queryKey?.[index] === part);
}
