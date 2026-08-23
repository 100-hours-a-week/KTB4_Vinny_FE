import { request } from '@/api/api';
import {
  watchlistListSchema,
  watchlistMoviesSchema,
  watchlistSchema,
} from '@/schema/watchlist';

function parse(schema, data, message) {
  const result = schema.safeParse(data);

  if (!result.success) {
    throw new Error(message);
  }

  return result.data;
}

export async function getWatchlists(options) {
  const data = await request('users/me/watchlists', options);
  return parse(watchlistListSchema, data, '워치리스트 응답 형식이 올바르지 않습니다.');
}

export async function createWatchlist(name, options) {
  const data = await request('users/me/watchlists', {
    ...options,
    json: { name },
    method: 'POST',
  });
  return parse(watchlistSchema, data, '워치리스트 생성 응답 형식이 올바르지 않습니다.');
}

export async function updateWatchlist(watchlistId, name, options) {
  const data = await request(`users/me/watchlists/${watchlistId}`, {
    ...options,
    json: { name },
    method: 'PATCH',
  });
  return parse(watchlistSchema, data, '워치리스트 수정 응답 형식이 올바르지 않습니다.');
}

export function deleteWatchlist(watchlistId, options) {
  return request(`users/me/watchlists/${watchlistId}`, {
    ...options,
    method: 'DELETE',
  });
}

export function addMovieToWatchlist(watchlistId, tmdbMovieId, options) {
  return request(`users/me/watchlists/${watchlistId}/movies/${tmdbMovieId}`, {
    ...options,
    method: 'POST',
  });
}

export function removeMovieFromWatchlist(watchlistId, tmdbMovieId, options) {
  return request(`users/me/watchlists/${watchlistId}/movies/${tmdbMovieId}`, {
    ...options,
    method: 'DELETE',
  });
}

export async function getWatchlistMovies(
  watchlistId,
  page = 1,
  limit = 8,
  options,
) {
  const searchParams = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  const data = await request(
    `users/me/watchlists/${watchlistId}/movies?${searchParams}`,
    options,
  );
  return parse(
    watchlistMoviesSchema,
    data,
    '워치리스트 영화 응답 형식이 올바르지 않습니다.',
  );
}
