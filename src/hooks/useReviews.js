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
  updateReview as requestUpdateReview,
} from '@/api/reviews';
import useReviewLikes from '@/hooks/useReviewLikes';

export default function useReviews({ tmdbMovieId }) {
  const [reviews, setReviews] = useState([]);
  const [totalReviews, setTotalReviews] = useState(0);
  const [sort, setSort] = useState('latest');
  const [isLoading, setIsLoading] = useState(true);
  const [isSorting, setIsSorting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState(null);
  const sortControllerRef = useRef(null);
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

    sortControllerRef.current?.abort();
    sortRef.current = 'latest';
    setSort('latest');
    reload({ signal: controller.signal, sort: 'latest' }).catch(() => {});
    return () => {
      controller.abort();
      sortControllerRef.current?.abort();
    };
  }, [reload]);

  const getSort = useCallback(() => sortRef.current, []);
  const {
    likingReviewIds,
    toggleLike,
  } = useReviewLikes({
    applyReviewList,
    getSort,
    setReviews,
    tmdbMovieId,
  });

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
    sortControllerRef.current?.abort();
    const controller = new AbortController();
    sortControllerRef.current = controller;

    try {
      const data = await getReviews(tmdbMovieId, {
        signal: controller.signal,
        sort: nextSort,
      });

      if (controller.signal.aborted) {
        return;
      }

      applyReviewList(data);
      sortRef.current = nextSort;
      setSort(nextSort);
    } catch (error) {
      if (error.name !== 'AbortError') {
        throw error;
      }
    } finally {
      if (sortControllerRef.current === controller) {
        sortControllerRef.current = null;
        setIsSorting(false);
      }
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
