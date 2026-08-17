export function getOptimisticReviewLike({
  confirmedCount,
  confirmedLiked,
  desiredLiked,
}) {
  const countAdjustment = desiredLiked === confirmedLiked
    ? 0
    : desiredLiked ? 1 : -1;

  return {
    isLiked: desiredLiked,
    likeCount: Math.max(0, confirmedCount + countAdjustment),
  };
}
