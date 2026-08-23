import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import Button from '@/components/button/Button';
import ConfirmDialog from '@/components/dialog/ConfirmDialog';
import MovieFeedback from '@/components/movie/MovieFeedback';
import MovieGridSkeleton from '@/components/movie/MovieGridSkeleton';
import Toast from '@/components/toast/Toast';
import WatchlistMovieCard from '@/components/watchlist/WatchlistMovieCard';
import { useAuth } from '@/context/auth-context';
import useToast from '@/hooks/useToast';
import useWatchlistMovieMutations from '@/hooks/useWatchlistMovieMutations';
import useWatchlistMovies, { WATCHLIST_MOVIES_PER_PAGE } from '@/hooks/useWatchlistMovies';
import useWatchlists from '@/hooks/useWatchlists';
import {
  WATCHLIST_NAME_MAX_LENGTH,
  watchlistNameSchema,
} from '@/schema/watchlist';
import { saveLoginRedirectPath } from '@/utils/authRedirect';
import styles from '@/pages/WatchlistsPage.module.scss';

export default function WatchlistsPage() {
  const { isInitializing, isLoggedIn } = useAuth();
  const pageScrollPositionRef = useRef(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get('watchlistId') || '';
  const pageParam = Number(searchParams.get('page'));
  const currentPage = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1;
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState('');
  const [renameName, setRenameName] = useState('');
  const [renameError, setRenameError] = useState('');
  const [isRenaming, setIsRenaming] = useState(false);
  const [isSavingName, setIsSavingName] = useState(false);
  const [watchlistToDelete, setWatchlistToDelete] = useState(null);
  const [removingMovieIds, setRemovingMovieIds] = useState(new Set());
  const { closeToast, showError, showSuccess, toast } = useToast();
  const { removeMovie } = useWatchlistMovieMutations();
  const {
    create,
    errorMessage: listError,
    isLoading: isListLoading,
    remove,
    retry: retryLists,
    update,
    watchlists,
  } = useWatchlists({ enabled: isLoggedIn });
  const selectedWatchlist = watchlists.find((item) => item.watchlistId === selectedId);
  const {
    errorMessage: moviesError,
    isLoading: isMoviesLoading,
    movies,
    retry: retryMovies,
    totalCount,
  } = useWatchlistMovies(selectedId, currentPage);
  const totalPages = Math.ceil(totalCount / WATCHLIST_MOVIES_PER_PAGE);

  const selectWatchlist = (watchlistId) => {
    setIsRenaming(false);
    setSearchParams({ page: '1', watchlistId });
  };

  const selectPage = (page) => {
    pageScrollPositionRef.current = window.scrollY;
    setSearchParams(
      { page: String(page), watchlistId: selectedId },
      { preventScrollReset: true },
    );
  };

  useLayoutEffect(() => {
    if (pageScrollPositionRef.current === null) return;

    window.scrollTo({
      behavior: 'instant',
      left: 0,
      top: pageScrollPositionRef.current,
    });
    pageScrollPositionRef.current = null;
  }, [currentPage]);

  useEffect(() => {
    if (isListLoading) return;

    if (watchlists.length === 0 && selectedId) {
      setSearchParams({}, { replace: true });
    } else if (!watchlists.some((item) => item.watchlistId === selectedId)) {
      if (watchlists[0]) {
        setSearchParams({ page: '1', watchlistId: watchlists[0].watchlistId }, { replace: true });
      }
    } else if (searchParams.get('page') !== String(currentPage)) {
      setSearchParams({ page: String(currentPage), watchlistId: selectedId }, { replace: true });
    }
  }, [currentPage, isListLoading, searchParams, selectedId, setSearchParams, watchlists]);

  useEffect(() => {
    if (!isInitializing && !isLoggedIn) {
      saveLoginRedirectPath('/watchlists');
    }
  }, [isInitializing, isLoggedIn]);

  useEffect(() => {
    if (!isMoviesLoading && totalPages > 0 && currentPage > totalPages) {
      setSearchParams(
        { page: String(totalPages), watchlistId: selectedId },
        { preventScrollReset: true, replace: true },
      );
    }
  }, [currentPage, isMoviesLoading, selectedId, setSearchParams, totalPages]);

  if (isInitializing) return <MovieGridSkeleton />;
  if (!isLoggedIn) {
    return <Navigate replace to="/login" />;
  }

  const validateName = (candidate, excludedId = '') => {
    const result = watchlistNameSchema.safeParse(candidate);
    if (!result.success) {
      return { error: result.error.issues[0].message, value: null };
    }
    const isDuplicate = watchlists.some((item) => (
      item.name === result.data && item.watchlistId !== excludedId
    ));
    if (isDuplicate) {
      return { error: '이미 사용 중인 워치리스트 이름입니다.', value: null };
    }
    return { error: '', value: result.data };
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    const validation = validateName(name);
    setNameError(validation.error);
    if (!validation.value) return;
    setIsSavingName(true);
    try {
      const created = await create(validation.value);
      selectWatchlist(created.watchlistId);
      setName('');
      showSuccess('워치리스트를 만들었습니다.');
    } catch (error) {
      setNameError(error.message || '워치리스트를 만들지 못했습니다.');
    } finally {
      setIsSavingName(false);
    }
  };

  const handleRename = async () => {
    if (!selectedWatchlist) return;
    const validation = validateName(renameName, selectedWatchlist.watchlistId);
    setRenameError(validation.error);
    if (!validation.value) return;
    setIsSavingName(true);
    try {
      await update({
        name: validation.value,
        watchlistId: selectedWatchlist.watchlistId,
      });
      setRenameName('');
      setIsRenaming(false);
      showSuccess('워치리스트 이름을 변경했습니다.');
    } catch (error) {
      setRenameError(error.message || '이름을 변경하지 못했습니다.');
    } finally {
      setIsSavingName(false);
    }
  };

  const handleDelete = async () => {
    if (!watchlistToDelete) return;
    try {
      await remove(watchlistToDelete.watchlistId);
      setWatchlistToDelete(null);
      showSuccess('워치리스트를 삭제했습니다.');
    } catch (error) {
      setWatchlistToDelete(null);
      showError(error.message || '워치리스트를 삭제하지 못했습니다.');
    }
  };

  const handleRemoveMovie = async (movie) => {
    setRemovingMovieIds((current) => new Set(current).add(movie.tmdbMovieId));
    try {
      await removeMovie({
        tmdbMovieId: movie.tmdbMovieId,
        watchlistId: selectedId,
      });
      if (movies.length === 1 && currentPage > 1) {
        selectPage(currentPage - 1);
      }
      showSuccess('워치리스트에서 영화를 제거했습니다.');
    } catch (error) {
      showError(error.message || '영화를 제거하지 못했습니다.');
    } finally {
      setRemovingMovieIds((current) => {
        const next = new Set(current);
        next.delete(movie.tmdbMovieId);
        return next;
      });
    }
  };

  if (isListLoading) return <MovieGridSkeleton />;
  if (listError) {
    return <MovieFeedback description={listError} onRetry={retryLists} title="워치리스트를 불러오지 못했습니다." />;
  }

  return (
    <section className={styles.page}>
      <header className={styles.pageHeader}>
        <h1>워치리스트</h1>
        <span>보고 싶은 영화를 나만의 목록에 담아보세요.</span>
      </header>
      <div className={styles.layout}>
        <aside className={styles.sidebar} aria-label="워치리스트 목록">
          <h2>내 목록</h2>
          <label className={styles.mobileSelect} htmlFor="watchlist-select">목록 선택</label>
          <select
            className={styles.mobileSelect}
            id="watchlist-select"
            onChange={(event) => selectWatchlist(event.target.value)}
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
                onClick={() => selectWatchlist(watchlist.watchlistId)}
                type="button"
              >{watchlist.name}</button>
            ))}
          </div>
          <form className={styles.nameForm} onSubmit={handleCreate}>
            <label htmlFor="watchlist-name">새 목록</label>
            <input
              autoComplete="off"
              id="watchlist-name"
              maxLength={WATCHLIST_NAME_MAX_LENGTH}
              onChange={(event) => setName(event.target.value)}
              placeholder="목록 이름"
              value={name}
            />
            {nameError ? <p role="alert">{nameError}</p> : null}
            <Button disabled={isSavingName} fullWidth size="small" type="submit">목록 만들기</Button>
          </form>
        </aside>

        <div className={styles.content}>
          {selectedWatchlist ? (
            <>
              <div className={styles.contentHeader}>
                {isRenaming ? (
                  <div className={styles.renameField}>
                    <input
                      aria-label="변경할 워치리스트 이름"
                      autoComplete="off"
                      maxLength={WATCHLIST_NAME_MAX_LENGTH}
                      onChange={(event) => setRenameName(event.target.value)}
                      value={renameName}
                    />
                    {renameError ? <p role="alert">{renameError}</p> : null}
                  </div>
                ) : <h2>{selectedWatchlist.name}</h2>}
                <div className={styles.headerActions}>
                  {isRenaming ? (
                    <>
                      <Button disabled={isSavingName} onClick={() => setIsRenaming(false)} size="small" variant="ghost">취소</Button>
                      <Button disabled={isSavingName} onClick={handleRename} size="small" variant="secondary">저장</Button>
                    </>
                  ) : (
                    <Button
                      onClick={() => {
                        setRenameName(selectedWatchlist.name);
                        setRenameError('');
                        setIsRenaming(true);
                      }}
                      size="small"
                      variant="secondary"
                    >이름 변경</Button>
                  )}
                  <Button onClick={() => setWatchlistToDelete(selectedWatchlist)} size="small" variant="danger">삭제</Button>
                </div>
              </div>
              {!isMoviesLoading ? <p className={styles.movieCount}>총 {totalCount}편</p> : null}
              {isMoviesLoading && movies.length === 0 ? <MovieGridSkeleton /> : null}
              {!isMoviesLoading && moviesError && movies.length === 0 ? (
                <MovieFeedback description={moviesError} onRetry={retryMovies} title="영화를 불러오지 못했습니다." />
              ) : null}
              {!isMoviesLoading && !moviesError && movies.length === 0 ? (
                <MovieFeedback description="영화 상세에서 이 목록에 영화를 추가해보세요." title="아직 저장한 영화가 없습니다." />
              ) : null}
              {movies.length > 0 ? (
                <div aria-busy={isMoviesLoading} className={styles.moviesArea}>
                  <div className={styles.moviesGrid}>
                  {movies.map((movie) => (
                    <WatchlistMovieCard
                      isRemoving={removingMovieIds.has(movie.tmdbMovieId)}
                      key={movie.tmdbMovieId}
                      movie={movie}
                      onRemove={handleRemoveMovie}
                    />
                  ))}
                  </div>
                  {isMoviesLoading ? <p className={styles.pageLoading}>다음 페이지를 불러오는 중...</p> : null}
                </div>
              ) : null}
              {moviesError && movies.length > 0 ? (
                <div className={styles.moreFeedback} role="alert">
                  <p>{moviesError}</p><button onClick={retryMovies} type="button">다시 시도</button>
                </div>
              ) : null}
              {!isMoviesLoading && !moviesError && totalPages > 1 ? (
                <Pagination
                  currentPage={currentPage}
                  onChange={selectPage}
                  totalPages={totalPages}
                />
              ) : null}
            </>
          ) : (
            <MovieFeedback description="첫 워치리스트를 만들고 영화를 저장해보세요." title="아직 워치리스트가 없습니다." />
          )}
        </div>
      </div>

      {watchlistToDelete ? (
        <ConfirmDialog
          confirmLabel="삭제하기"
          description="목록에 담긴 영화 연결도 함께 삭제되며 복구할 수 없습니다."
          onCancel={() => setWatchlistToDelete(null)}
          onConfirm={handleDelete}
          open
          title={`‘${watchlistToDelete.name}’을 삭제할까요?`}
        />
      ) : null}
      {toast ? <Toast onClose={closeToast} variant={toast.variant}>{toast.message}</Toast> : null}
    </section>
  );
}

function Pagination({ currentPage, onChange, totalPages }) {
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
