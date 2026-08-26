import { useEffect, useRef, useState } from 'react';
import DropdownMenu from '@/components/dropdown/DropdownMenu';
import { formatRelativeTime, getDateTimeValue } from '@/utils/date';
import { getFullImageUrl } from '@/utils/image';
import styles from '@/components/review/ReviewItem.module.scss';

export default function ReviewItem({
  isLikeDisabled,
  isLiking,
  onDelete,
  onEdit,
  onLike,
  review,
}) {
  const [isContentExpanded, setIsContentExpanded] = useState(false);
  const [isContentOverflowing, setIsContentOverflowing] = useState(false);
  const contentRef = useRef(null);
  const profileImageUrl = getFullImageUrl(review.author.profileImage);
  const profileInitial = review.author.nickname.trim().charAt(0);
  const displayContent = review.content.replace(/\n{3,}/g, '\n\n');

  useEffect(() => {
    if (isContentExpanded || !contentRef.current) {
      return undefined;
    }

    const contentElement = contentRef.current;
    const checkOverflow = () => {
      setIsContentOverflowing(
        contentElement.scrollHeight > contentElement.clientHeight + 1,
      );
    };
    const resizeObserver = new ResizeObserver(checkOverflow);

    checkOverflow();
    resizeObserver.observe(contentElement);
    return () => resizeObserver.disconnect();
  }, [displayContent, isContentExpanded]);

  return (
    <article className={styles.item}>
      <div className={styles.author}>
        <div
          className={styles.avatar}
          style={profileImageUrl ? { backgroundImage: `url("${profileImageUrl}")` } : undefined}
        >
          {!profileImageUrl ? profileInitial : null}
        </div>
        <div className={styles.authorInfo}>
          <strong>{review.author.nickname}</strong>
          <p className={styles.rating} aria-label={`별점 ${review.rating}점`}>
            <span
              aria-hidden="true"
              className={styles.ratingStars}
              style={{ '--rating-fill': `${(review.rating / 5) * 100}%` }}
            >
              <span>☆☆☆☆☆</span>
              <span>★★★★★</span>
            </span>
            <b>{review.rating}</b>
          </p>
          <time dateTime={getDateTimeValue(review.updatedAt)}>
            {formatRelativeTime(review.updatedAt)}
            {review.isUpdated ? ' · 수정됨' : ''}
          </time>
        </div>
      </div>

      <div className={styles.body}>
        <p
          className={`${styles.content} ${isContentExpanded ? '' : styles.contentCollapsed}`}
          id={`review-content-${review.reviewId}`}
          ref={contentRef}
        >
          {displayContent}
        </p>
        {isContentOverflowing || isContentExpanded ? (
          <button
            aria-controls={`review-content-${review.reviewId}`}
            aria-expanded={isContentExpanded}
            className={styles.contentToggle}
            onClick={() => setIsContentExpanded((expanded) => !expanded)}
            type="button"
          >
            {isContentExpanded ? '접기' : '더보기'}
          </button>
        ) : null}
        <button
          aria-label={review.isLiked ? `좋아요 취소, 현재 ${review.likeCount}개` : `좋아요, 현재 ${review.likeCount}개`}
          aria-pressed={review.isLiked}
          aria-busy={isLiking}
          className={styles.likeButton}
          disabled={isLikeDisabled}
          onClick={() => onLike(review)}
          type="button"
        >
          <HeartIcon />
          <span>{review.likeCount}</span>
        </button>
      </div>

      {review.isOwner ? (
        <DropdownMenu
          ariaLabel="리뷰 메뉴 열기"
          className={styles.menuWrap}
          items={[
            {
              label: '수정하기',
              onSelect: () => onEdit(review),
              value: 'edit',
            },
            {
              label: '삭제하기',
              onSelect: () => onDelete(review),
              tone: 'danger',
              value: 'delete',
            },
          ]}
          trigger={<span aria-hidden="true">•••</span>}
          triggerClassName={styles.menuButton}
        />
      ) : null}
    </article>
  );
}

function HeartIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
    </svg>
  );
}
