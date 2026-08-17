import { useEffect, useRef, useState } from 'react';
import {
  getReviews,
  setReviewLike as requestSetReviewLike,
} from '@/api/reviews';

export default function useReviewLikes({
  applyReviewList,
  getSort,
  setReviews,
  tmdbMovieId,
}) {
  const [likingReviewIds, setLikingReviewIds] = useState(() => new Set());
  const generationRef = useRef(0);
  const likeSyncsRef = useRef(new Map());

  useEffect(() => {
    generationRef.current += 1;
    const currentSyncs = likeSyncsRef.current;
    setLikingReviewIds(new Set());

    return () => {
      currentSyncs.forEach((sync) => sync.controller.abort());
      currentSyncs.clear();
    };
  }, [tmdbMovieId]);

  const isCurrentSync = (reviewId, sync) => (
    generationRef.current === sync.generation
    && likeSyncsRef.current.get(reviewId) === sync
  );

  const renderDesiredLike = (reviewId, sync) => {
    if (!isCurrentSync(reviewId, sync)) {
      return;
    }

    setReviews((currentReviews) => currentReviews.map((review) => {
      if (review.reviewId !== reviewId) {
        return review;
      }

      const countAdjustment = sync.desiredLiked === sync.confirmedLiked
        ? 0
        : sync.desiredLiked ? 1 : -1;

      return {
        ...review,
        isLiked: sync.desiredLiked,
        likeCount: Math.max(0, sync.confirmedCount + countAdjustment),
      };
    }));
  };

  const syncLike = async (reviewId, sync) => {
    setLikingReviewIds((currentIds) => new Set(currentIds).add(reviewId));

    try {
      while (isCurrentSync(reviewId, sync)) {
        while (
          isCurrentSync(reviewId, sync)
          && sync.confirmedLiked !== sync.desiredLiked
        ) {
          const requestedLiked = sync.desiredLiked;
          const like = await requestSetReviewLike(
            tmdbMovieId,
            reviewId,
            requestedLiked,
            { signal: sync.controller.signal },
          );

          if (!isCurrentSync(reviewId, sync)) {
            return;
          }

          sync.confirmedLiked = like.liked;
          sync.confirmedCount = like.likeCount;
          renderDesiredLike(reviewId, sync);
        }

        if (!isCurrentSync(reviewId, sync) || getSort() !== 'likes') {
          break;
        }

        const data = await getReviews(tmdbMovieId, {
          signal: sync.controller.signal,
          sort: 'likes',
        });

        if (!isCurrentSync(reviewId, sync)) {
          return;
        }

        const serverReview = data.reviews.find(
          (review) => review.reviewId === reviewId,
        );
        applyReviewList(data);

        if (serverReview) {
          sync.confirmedLiked = serverReview.isLiked;
          sync.confirmedCount = serverReview.likeCount;
        }

        if (sync.confirmedLiked === sync.desiredLiked) {
          break;
        }

        renderDesiredLike(reviewId, sync);
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        return;
      }

      if (isCurrentSync(reviewId, sync)) {
        sync.desiredLiked = sync.confirmedLiked;
        renderDesiredLike(reviewId, sync);
      }

      throw error;
    } finally {
      if (isCurrentSync(reviewId, sync)) {
        likeSyncsRef.current.delete(reviewId);
        setLikingReviewIds((currentIds) => {
          const nextIds = new Set(currentIds);
          nextIds.delete(reviewId);
          return nextIds;
        });
      }
    }
  };

  const toggleLike = (review) => {
    let sync = likeSyncsRef.current.get(review.reviewId);

    if (!sync) {
      sync = {
        confirmedCount: review.likeCount,
        confirmedLiked: review.isLiked,
        controller: new AbortController(),
        desiredLiked: review.isLiked,
        generation: generationRef.current,
        promise: null,
      };
      likeSyncsRef.current.set(review.reviewId, sync);
    }

    sync.desiredLiked = !sync.desiredLiked;
    renderDesiredLike(review.reviewId, sync);

    if (!sync.promise) {
      sync.promise = syncLike(review.reviewId, sync);
    }

    return sync.promise;
  };

  return {
    likingReviewIds,
    toggleLike,
  };
}
