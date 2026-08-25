import WatchlistCreateForm from '@/components/watchlist/WatchlistCreateForm';
import styles from '@/components/watchlist/WatchlistSidebar.module.scss';

export default function WatchlistSidebar({
  onCreate,
  onSelect,
  selectedId,
  watchlists,
}) {
  return (
    <aside className={styles.sidebar} aria-label="워치리스트 목록">
      <h2>내 목록</h2>
      <label className={styles.mobileSelect} htmlFor="watchlist-select">목록 선택</label>
      <select
        className={styles.mobileSelect}
        id="watchlist-select"
        onChange={(event) => onSelect(event.target.value)}
        value={selectedId}
      >
        {watchlists.map((watchlist) => (
          <option key={watchlist.watchlistId} value={watchlist.watchlistId}>{watchlist.name}</option>
        ))}
      </select>
      <div className={styles.listButtons}>
        {watchlists.map((watchlist) => (
          <button
            aria-current={selectedId === watchlist.watchlistId ? 'true' : undefined}
            key={watchlist.watchlistId}
            onClick={() => onSelect(watchlist.watchlistId)}
            type="button"
          >{watchlist.name}</button>
        ))}
      </div>
      <WatchlistCreateForm onCreate={onCreate} />
    </aside>
  );
}
