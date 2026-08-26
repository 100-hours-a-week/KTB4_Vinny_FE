import DropdownMenu from '@/components/dropdown/DropdownMenu';
import ReviewItem from '@/components/review/ReviewItem';
import styles from '@/components/review/ReviewList.module.scss';

export default function ReviewList({
  errorMessage,
  isLoading,
  isSorting,
  likingReviewIds,
  onDelete,
  onEdit,
  onLike,
  onRetry,
  onSortChange,
  reviews,
  sort,
  totalReviews,
}) {
  const isLikePending = likingReviewIds.size > 0;

  return (
    <section aria-labelledby="review-list-title" className={styles.section}>
      <div className={styles.header}>
        <h2 id="review-list-title">
          리뷰 <span>{totalReviews}개</span>
        </h2>
        {!isLoading && totalReviews > 0 ? (
          <DropdownMenu
            ariaLabel="리뷰 정렬"
            className={styles.sortControl}
            disabled={isSorting || isLikePending}
            items={[
              {
                label: '최신순',
                onSelect: () => onSortChange('latest'),
                selected: sort === 'latest',
                value: 'latest',
              },
              {
                label: '좋아요순',
                onSelect: () => onSortChange('likes'),
                selected: sort === 'likes',
                value: 'likes',
              },
            ]}
            trigger={(
              <>
                <span>{sort === 'latest' ? '최신순' : '좋아요순'}</span>
                <ChevronDownIcon />
              </>
            )}
            triggerClassName={styles.sortButton}
          />
        ) : null}
      </div>
      {isLoading ? (
        <div aria-label="리뷰를 불러오는 중" className={styles.loading} role="status">
          <span />
        </div>
      ) : errorMessage ? (
        <div className={styles.error} role="alert">
          <p>{errorMessage}</p>
          <button onClick={onRetry} type="button">다시 시도</button>
        </div>
      ) : reviews.length > 0 ? (
        <div className={styles.list}>
          {reviews.map((review) => (
            <ReviewItem
              isLikeDisabled={isSorting}
              isLiking={likingReviewIds.has(review.reviewId)}
              key={review.reviewId}
              onDelete={onDelete}
              onEdit={onEdit}
              onLike={onLike}
              review={review}
            />
          ))}
        </div>
      ) : (
        <p className={styles.empty}>첫 번째 리뷰를 남겨보세요.</p>
      )}
    </section>
  );
}

function ChevronDownIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20">
      <path d="m5.5 7.5 4.5 4.5 4.5-4.5" />
    </svg>
  );
}
