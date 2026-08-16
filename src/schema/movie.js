import { z } from 'zod';

export const tmdbMovieIdSchema = z.string().regex(/^\d+$/);

export const featuredMovieSchema = z.object({
  tmdbMovieId: tmdbMovieIdSchema,
  title: z.string().min(1),
  originalTitle: z.string(),
  overview: z.string(),
  backdropPath: z.string().nullable(),
  releaseYear: z.number().int().nullable(),
});

export const movieCardSchema = z.object({
  tmdbMovieId: tmdbMovieIdSchema,
  title: z.string().min(1),
  posterPath: z.string().nullable(),
  rating: z.number().min(0).max(5),
});

const createMovieListSchema = (movieSchema) => z.object({
  movies: z.array(movieSchema),
  page: z.number().int().positive(),
  nextPage: z.number().int().positive().nullable(),
  hasNext: z.boolean(),
});

export const featuredMovieListSchema = createMovieListSchema(featuredMovieSchema);
export const movieCardListSchema = createMovieListSchema(movieCardSchema);

export const movieDetailSchema = z.object({
  tmdbMovieId: z.coerce.number().int().positive(),
  title: z.string().min(1),
  overview: z.string(),
  rating: z.number().min(0).max(5),
  cineonRating: z.number().min(0).max(5),
  genres: z.array(z.string()),
  runtime: z.number().int().nonnegative().nullable(),
  posterPath: z.string().nullable(),
  backdropPath: z.string().nullable(),
  releaseDate: z.union([z.number().int(), z.string()]).nullable(),
  reviewCount: z.number().int().nonnegative(),
  watchlisted: z.boolean(),
  watchlists: z.array(z.object({
    watchlistId: z.string().regex(/^\d+$/),
    name: z.string().min(1).max(50),
  })),
}).refine(
  (movie) => movie.watchlisted === (movie.watchlists.length > 0),
  { message: '워치리스트 상태가 일치하지 않습니다.' },
);
