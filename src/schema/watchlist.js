import { z } from 'zod';
import { movieCardSchema } from '@/schema/movie';

export const watchlistIdSchema = z.string().regex(/^\d+$/);
export const WATCHLIST_NAME_MAX_LENGTH = 30;

export const watchlistSchema = z.object({
  watchlistId: watchlistIdSchema,
  name: z.string().min(1).max(50),
});

export const watchlistListSchema = z.object({
  watchlists: z.array(watchlistSchema),
});

export const watchlistMovieSchema = movieCardSchema;

export const watchlistMoviesSchema = z.object({
  movies: z.array(watchlistMovieSchema),
  page: z.number().int().positive(),
  nextPage: z.number().int().positive().nullable(),
  hasNext: z.boolean(),
  totalCount: z.number().int().nonnegative(),
});

export const watchlistNameSchema = z.string().trim().min(
  1,
  '워치리스트 이름을 입력해주세요.',
).max(
  WATCHLIST_NAME_MAX_LENGTH,
  `워치리스트 이름은 ${WATCHLIST_NAME_MAX_LENGTH}자 이하로 입력해주세요.`,
);
