import styles from '@/components/watchlist/WatchlistPagination.module.scss';

export default function WatchlistPagination({ currentPage, onChange, totalPages }) {
  const windowSize = 5;
  const startPage = Math.max(
    1,
    Math.min(currentPage - Math.floor(windowSize / 2), totalPages - windowSize + 1),
  );
  const endPage = Math.min(totalPages, startPage + windowSize - 1);
  const pages = Array.from(
    { length: endPage - startPage + 1 },
    (_, index) => startPage + index,
  );

  return (
    <nav aria-label="워치리스트 영화 페이지" className={styles.pagination}>
      <button disabled={currentPage === 1} onClick={() => onChange(currentPage - 1)} type="button">이전</button>
      {pages.map((page) => (
        <button
          aria-current={page === currentPage ? 'page' : undefined}
          key={page}
          onClick={() => onChange(page)}
          type="button"
        >{page}</button>
      ))}
      <button disabled={currentPage === totalPages} onClick={() => onChange(currentPage + 1)} type="button">다음</button>
    </nav>
  );
}
