import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  createReview as requestCreateReview,
  deleteReview as requestDeleteReview,
  getReviews,
  toggleReviewLike as requestToggleReviewLike,
  updateReview as requestUpdateReview,
} from '@/api/reviews';

export default function useReviews({ tmdbMovieId }) {
  const [reviews, setReviews] = useState([]);
  const [totalReviews, setTotalReviews] = useState(0);
  const [sort, setSort] = useState('latest');
  const [isLoading, setIsLoading] = useState(true);
  const [isSorting, setIsSorting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [likingReviewIds, setLikingReviewIds] = useState(() => new Set());
  const [error, setError] = useState(null);
  const sortRef = useRef('latest');

  const applyReviewList = useCallback((data) => {
    setReviews(data.reviews);
    setTotalReviews(data.totalReviews);
  }, []);

  const reload = useCallback(async ({
    setErrorOnFailure = true,
    showLoading = true,
    signal,
    sort: requestedSort,
  } = {}) => {
    if (showLoading) {
      setIsLoading(true);
    }
    setError(null);

    try {
      const data = await getReviews(tmdbMovieId, {
        signal,
        sort: requestedSort || sortRef.current,
      });
      applyReviewList(data);
      return data;
    } catch (error) {
      if (error.name !== 'AbortError' && setErrorOnFailure) {
        setError(error);
      }
      throw error;
    } finally {
      if (showLoading && !signal?.aborted) {
        setIsLoading(false);
      }
    }
  }, [applyReviewList, tmdbMovieId]);

  useEffect(() => {
    const controller = new AbortController();

    sortRef.current = 'latest';
    setSort('latest');
    reload({ signal: controller.signal, sort: 'latest' }).catch(() => {});
    return () => controller.abort();
  }, [reload]);

  const create = async (payload) => {
    setIsSaving(true);

    try {
      return await requestCreateReview(tmdbMovieId, payload);
    } finally {
      setIsSaving(false);
    }
  };

  const update = async (reviewId, payload) => {
    setIsSaving(true);

    try {
      const updatedReview = await requestUpdateReview(
        reviewId,
        payload,
      );
      setReviews((currentReviews) => currentReviews.map((review) => (
        review.reviewId === updatedReview.reviewId ? updatedReview : review
      )));
      return updatedReview;
    } finally {
      setIsSaving(false);
    }
  };

  const remove = async (reviewId) => {
    setIsDeleting(true);

    try {
      await requestDeleteReview(reviewId);
      setReviews((currentReviews) => currentReviews.filter(
        (review) => review.reviewId !== reviewId,
      ));
      setTotalReviews((currentTotal) => Math.max(0, currentTotal - 1));
    } finally {
      setIsDeleting(false);
    }
  };

  const changeSort = async (nextSort) => {
    if (nextSort === sort) {
      return;
    }

    setIsSorting(true);

    try {
      const data = await getReviews(tmdbMovieId, { sort: nextSort });
      applyReviewList(data);
      sortRef.current = nextSort;
      setSort(nextSort);
    } finally {
      setIsSorting(false);
    }
  };

  const toggleLike = async (reviewId) => {
    setLikingReviewIds((currentIds) => new Set(currentIds).add(reviewId));

    try {
      const like = await requestToggleReviewLike(tmdbMovieId, reviewId);
      setReviews((currentReviews) => currentReviews.map((review) => (
        review.reviewId === reviewId
          ? {
            ...review,
            isLiked: like.liked,
            likeCount: like.likeCount,
          }
          : review
      )));

      if (sortRef.current === 'likes') {
        try {
          const data = await getReviews(tmdbMovieId, { sort: 'likes' });

          if (sortRef.current === 'likes') {
            applyReviewList(data);
          }
        } catch {
          // 좋아요 요청은 성공했으므로 갱신된 상태를 유지한다.
        }
      }

      return like;
    } finally {
      setLikingReviewIds((currentIds) => {
        const nextIds = new Set(currentIds);
        nextIds.delete(reviewId);
        return nextIds;
      });
    }
  };

  return {
    changeSort,
    create,
    error,
    isDeleting,
    isLoading,
    isSaving,
    isSorting,
    likingReviewIds,
    reload,
    remove,
    reviews,
    sort,
    totalReviews,
    toggleLike,
    update,
  };
}
