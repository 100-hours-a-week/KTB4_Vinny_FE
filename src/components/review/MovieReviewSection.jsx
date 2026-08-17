import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ConfirmDialog from '@/components/dialog/ConfirmDialog';
import ReviewForm from '@/components/review/ReviewForm';
import ReviewList from '@/components/review/ReviewList';
import Toast from '@/components/toast/Toast';
import { useAuth } from '@/context/auth-context';
import useReviews from '@/hooks/useReviews';
import useToast from '@/hooks/useToast';
import { saveLoginRedirectPath } from '@/utils/authRedirect';
import styles from '@/components/review/MovieReviewSection.module.scss';

function getReviewErrorMessage(error) {
  return error?.message || '리뷰 요청에 실패했습니다.';
}

export default function MovieReviewSection({
  onMovieChange,
  tmdbMovieId,
}) {
  const navigate = useNavigate();
  const sectionRef = useRef(null);
  const { isLoggedIn } = useAuth();
  const [editingReview, setEditingReview] = useState(null);
  const [reviewToDelete, setReviewToDelete] = useState(null);
  const [isLoginDialogOpen, setIsLoginDialogOpen] = useState(false);
  const {
    closeToast,
    showError,
    showSuccess,
    toast,
  } = useToast();
  const {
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
  } = useReviews({ tmdbMovieId });
  const hasOwnReview = reviews.some((review) => review.isOwner);
  const listError = error
    ? getReviewErrorMessage(error)
    : '';

  const handleReviewSubmit = async (payload) => {
    if (!isLoggedIn) {
      setIsLoginDialogOpen(true);
      return false;
    }

    closeToast();

    try {
      if (editingReview) {
        await update(
          editingReview.reviewId,
          payload,
        );
        setEditingReview(null);
        showSuccess('리뷰를 수정했습니다.');
      } else {
        await create(payload);

        try {
          await reload({ setErrorOnFailure: false, showLoading: false });
          showSuccess('리뷰를 등록했습니다.');
        } catch {
          showSuccess('리뷰를 등록했지만 목록을 새로 불러오지 못했습니다.');
        }
      }

      onMovieChange();
      return true;
    } catch (error) {
      showError(getReviewErrorMessage(error));
      return false;
    }
  };

  const handleEdit = (review) => {
    setEditingReview(review);
    window.requestAnimationFrame(() => {
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleLike = async (review) => {
    if (!isLoggedIn) {
      setIsLoginDialogOpen(true);
      return;
    }

    closeToast();

    try {
      await toggleLike({
        isLiked: review.isLiked,
        likeCount: review.likeCount,
        reviewId: review.reviewId,
      });
    } catch (error) {
      showError(error?.message || '리뷰 좋아요 요청에 실패했습니다.');
    }
  };

  const handleSortChange = async (nextSort) => {
    closeToast();

    try {
      await changeSort(nextSort);
    } catch (error) {
      showError(error?.message || '리뷰 정렬에 실패했습니다.');
    }
  };

  const handleDelete = async () => {
    if (!reviewToDelete || !isLoggedIn) {
      return;
    }

    closeToast();

    try {
      await remove(reviewToDelete.reviewId);

      if (editingReview?.reviewId === reviewToDelete.reviewId) {
        setEditingReview(null);
      }

      setReviewToDelete(null);
      showSuccess('리뷰를 삭제했습니다.');
      onMovieChange();
    } catch (error) {
      setReviewToDelete(null);
      showError(getReviewErrorMessage(error));
    }
  };

  const handleLoginConfirm = () => {
    saveLoginRedirectPath(`/movies/${tmdbMovieId}`);
    navigate('/login');
  };

  return (
    <div className={styles.section} ref={sectionRef}>
      {!isLoading && !listError ? (
        <ReviewForm
          editingReview={editingReview}
          hasOwnReview={hasOwnReview}
          isLoggedIn={isLoggedIn}
          isSubmitting={isSaving}
          onCancelEdit={() => setEditingReview(null)}
          onLoginRequired={() => setIsLoginDialogOpen(true)}
          onSubmit={handleReviewSubmit}
        />
      ) : null}
      <ReviewList
        errorMessage={listError}
        isLoading={isLoading}
        isSorting={isSorting}
        likingReviewIds={likingReviewIds}
        onDelete={setReviewToDelete}
        onEdit={handleEdit}
        onLike={handleLike}
        onRetry={() => reload().catch(() => {})}
        onSortChange={handleSortChange}
        reviews={reviews}
        sort={sort}
        totalReviews={totalReviews}
      />

      {isLoginDialogOpen ? (
        <ConfirmDialog
          cancelLabel="취소"
          confirmLabel="로그인하기"
          description="로그인 후 가능한 서비스입니다. 로그인 페이지로 이동합니다."
          onCancel={() => setIsLoginDialogOpen(false)}
          onConfirm={handleLoginConfirm}
          open
          title="로그인이 필요합니다"
        />
      ) : null}
      {reviewToDelete ? (
        <ConfirmDialog
          confirmLabel="삭제하기"
          description="삭제한 리뷰는 복구할 수 없습니다."
          isPending={isDeleting}
          onCancel={() => setReviewToDelete(null)}
          onConfirm={handleDelete}
          open
          title="리뷰를 삭제할까요?"
        />
      ) : null}

      {toast ? (
        <Toast onClose={closeToast} variant={toast.variant}>
          {toast.message}
        </Toast>
      ) : null}
    </div>
  );
}
