export function formatRelativeTime(dateValue) {
  const normalizedDateValue = typeof dateValue === 'string'
    ? dateValue.replace(' ', 'T')
    : dateValue;
  const timestamp = new Date(normalizedDateValue).getTime();
  const elapsedSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));

  if (elapsedSeconds < 60) {
    return '방금 전';
  }

  const elapsedMinutes = Math.floor(elapsedSeconds / 60);
  if (elapsedMinutes < 60) {
    return `${elapsedMinutes}분 전`;
  }

  const elapsedHours = Math.floor(elapsedMinutes / 60);
  if (elapsedHours < 24) {
    return `${elapsedHours}시간 전`;
  }

  const elapsedDays = Math.floor(elapsedHours / 24);
  if (elapsedDays < 30) {
    return `${elapsedDays}일 전`;
  }

  if (elapsedDays < 365) {
    return `${Math.floor(elapsedDays / 30)}개월 전`;
  }

  return `${Math.floor(elapsedDays / 365)}년 전`;
}

export function getDateTimeValue(dateValue) {
  return typeof dateValue === 'string'
    ? dateValue.replace(' ', 'T')
    : dateValue;
}
