import styles from '@/components/watchlist/WatchlistLayout.module.scss';

export default function WatchlistLayout({ children, sidebar }) {
  return (
    <section className={styles.page}>
      <header className={styles.pageHeader}>
        <h1>워치리스트</h1>
        <span>보고 싶은 영화를 나만의 목록에 담아보세요.</span>
      </header>
      <div className={styles.layout}>
        {sidebar}
        <div className={styles.content}>{children}</div>
      </div>
    </section>
  );
}
