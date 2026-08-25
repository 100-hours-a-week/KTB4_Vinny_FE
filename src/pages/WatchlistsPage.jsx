import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import ConfirmDialog from '@/components/dialog/ConfirmDialog';
import MovieFeedback from '@/components/movie/MovieFeedback';
import MovieGridSkeleton from '@/components/movie/MovieGridSkeleton';
import Toast from '@/components/toast/Toast';
import WatchlistHeader from '@/components/watchlist/WatchlistHeader';
import WatchlistLayout from '@/components/watchlist/WatchlistLayout';
import WatchlistMovieList from '@/components/watchlist/WatchlistMovieList';
import WatchlistSidebar from '@/components/watchlist/WatchlistSidebar';
import { useAuth } from '@/context/auth-context';
import useToast from '@/hooks/useToast';
import useWatchlistMovieMutations from '@/hooks/useWatchlistMovieMutations';
import useWatchlistMovies, { WATCHLIST_MOVIES_PER_PAGE } from '@/hooks/useWatchlistMovies';
import useWatchlists from '@/hooks/useWatchlists';
import { watchlistNameSchema } from '@/schema/watchlist';
import { saveLoginRedirectPath } from '@/utils/authRedirect';

export default function WatchlistsPage() {
  const { isInitializing, isLoggedIn } = useAuth();
  const pageScrollPositionRef = useRef(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get('watchlistId') || '';
  const pageParam = Number(searchParams.get('page'));
  const currentPage = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1;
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
    isPageLoading: isMoviesPageLoading,
    movies,
    retry: retryMovies,
    totalCount,
  } = useWatchlistMovies(selectedId, currentPage);
  const totalPages = Math.ceil(totalCount / WATCHLIST_MOVIES_PER_PAGE);

  const selectWatchlist = (watchlistId) => {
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

  const handleCreate = async (nextName) => {
    const validation = validateName(nextName);
    if (!validation.value) {
      throw new Error(validation.error);
    }

    const created = await create(validation.value);
    selectWatchlist(created.watchlistId);
    showSuccess('워치리스트를 만들었습니다.');
  };

  const handleRename = async (nextName) => {
    if (!selectedWatchlist) return;
    const validation = validateName(nextName, selectedWatchlist.watchlistId);
    if (!validation.value) {
      throw new Error(validation.error);
    }

    await update({
      name: validation.value,
      watchlistId: selectedWatchlist.watchlistId,
    });
    showSuccess('워치리스트 이름을 변경했습니다.');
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
    <>
      <WatchlistLayout
        sidebar={(
          <WatchlistSidebar
            onCreate={handleCreate}
            onSelect={selectWatchlist}
            selectedId={selectedId}
            watchlists={watchlists}
          />
        )}
      >
        {selectedWatchlist ? (
          <>
            <WatchlistHeader
              key={selectedWatchlist.watchlistId}
              name={selectedWatchlist.name}
              onDelete={() => setWatchlistToDelete(selectedWatchlist)}
              onRename={handleRename}
            />
            <WatchlistMovieList
              currentPage={currentPage}
              errorMessage={moviesError}
              isLoading={isMoviesLoading}
              isPageLoading={isMoviesPageLoading}
              movies={movies}
              onPageChange={selectPage}
              onRemoveMovie={handleRemoveMovie}
              removingMovieIds={removingMovieIds}
              retry={retryMovies}
              totalCount={totalCount}
              totalPages={totalPages}
            />
          </>
        ) : (
          <MovieFeedback description="첫 워치리스트를 만들고 영화를 저장해보세요." title="아직 워치리스트가 없습니다." />
        )}
      </WatchlistLayout>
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
    </>
  );
}
