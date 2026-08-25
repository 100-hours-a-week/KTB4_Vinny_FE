import { useRef, useState } from 'react';
import Button from '@/components/button/Button';
import Dialog from '@/components/dialog/Dialog';
import useWatchlistMovieMutations from '@/hooks/useWatchlistMovieMutations';
import useWatchlists from '@/hooks/useWatchlists';
import {
  WATCHLIST_NAME_MAX_LENGTH,
  watchlistNameSchema,
} from '@/schema/watchlist';
import styles from '@/components/watchlist/WatchlistPickerDialog.module.scss';

export default function WatchlistPickerDialog({
  movie,
  onClose,
  onError,
  onMovieChange,
  onSuccess,
  open,
}) {
  const titleRef = useRef(null);
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState('');
  const [pendingIds, setPendingIds] = useState(new Set());
  const [isCreating, setIsCreating] = useState(false);
  const { addMovie, removeMovie } = useWatchlistMovieMutations();
  const { create, errorMessage, isLoading, retry, watchlists } = useWatchlists();
  const includedIds = new Set(movie.watchlists.map((watchlist) => watchlist.watchlistId));
  const isPending = isCreating || pendingIds.size > 0;

  const handleToggle = async (watchlistId) => {
    if (pendingIds.has(watchlistId)) return;
    setPendingIds((current) => new Set(current).add(watchlistId));

    try {
      if (includedIds.has(watchlistId)) {
        await removeMovie({
          tmdbMovieId: movie.tmdbMovieId,
          watchlistId,
        });
        onSuccess('워치리스트에서 영화를 제거했습니다.');
      } else {
        await addMovie({
          tmdbMovieId: movie.tmdbMovieId,
          watchlistId,
        });
        onSuccess('워치리스트에 영화를 저장했습니다.');
      }
      await onMovieChange();
    } catch (error) {
      onError(error.message || '워치리스트를 변경하지 못했습니다.');
    } finally {
      setPendingIds((current) => {
        const next = new Set(current);
        next.delete(watchlistId);
        return next;
      });
    }
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    const result = watchlistNameSchema.safeParse(name);
    if (!result.success) {
      setNameError(result.error.issues[0].message);
      return;
    }
    if (watchlists.some((watchlist) => watchlist.name === result.data)) {
      setNameError('이미 사용 중인 워치리스트 이름입니다.');
      return;
    }

    setIsCreating(true);
    setNameError('');
    try {
      const created = await create(result.data);
      await addMovie({
        tmdbMovieId: movie.tmdbMovieId,
        watchlistId: created.watchlistId,
      });
      setName('');
      await onMovieChange();
      onSuccess('워치리스트를 만들고 영화를 저장했습니다.');
    } catch (error) {
      setNameError(error.message || '워치리스트를 만들지 못했습니다.');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Dialog
      aria-labelledby="watchlist-picker-title"
      className={styles.dialog}
      initialFocusRef={titleRef}
      isDismissible={!isPending}
      onClose={onClose}
      open={open}
    >
      <div className={styles.dialogHeader}>
        <div>
          <p>워치리스트</p>
          <h2 id="watchlist-picker-title" ref={titleRef} tabIndex={-1}>{movie.title}</h2>
        </div>
        <button aria-label="닫기" disabled={isPending} onClick={onClose} type="button">×</button>
      </div>

      {isLoading ? <p className={styles.feedback}>목록을 불러오는 중...</p> : null}
      {errorMessage ? (
        <div className={styles.feedback} role="alert">
          <p>{errorMessage}</p>
          <button onClick={retry} type="button">다시 시도</button>
        </div>
      ) : null}
      {!isLoading && !errorMessage ? (
        <div className={styles.list}>
          {watchlists.length === 0 ? (
            <p className={styles.empty}>아직 워치리스트가 없습니다. 첫 목록을 만들어보세요.</p>
          ) : watchlists.map((watchlist) => (
            <label key={watchlist.watchlistId}>
              <input
                checked={includedIds.has(watchlist.watchlistId)}
                disabled={pendingIds.has(watchlist.watchlistId)}
                onChange={() => handleToggle(watchlist.watchlistId)}
                type="checkbox"
              />
              <span>{watchlist.name}</span>
              {pendingIds.has(watchlist.watchlistId) ? <small>처리 중...</small> : null}
            </label>
          ))}
        </div>
      ) : null}

      <form className={styles.createForm} onSubmit={handleCreate}>
        <label htmlFor="new-watchlist-name">새 워치리스트</label>
        <div>
          <input
            aria-describedby={nameError ? 'new-watchlist-error' : undefined}
            autoComplete="off"
            id="new-watchlist-name"
            maxLength={WATCHLIST_NAME_MAX_LENGTH}
            onChange={(event) => setName(event.target.value)}
            placeholder="목록 이름"
            value={name}
          />
          <Button disabled={isCreating} size="small" type="submit">
            {isCreating ? '생성 중...' : '생성하고 저장'}
          </Button>
        </div>
        {nameError ? <p id="new-watchlist-error" role="alert">{nameError}</p> : null}
      </form>
    </Dialog>
  );
}
