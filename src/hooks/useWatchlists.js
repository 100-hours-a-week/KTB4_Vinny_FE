import { useCallback, useEffect, useState } from 'react';
import {
  createWatchlist,
  deleteWatchlist,
  getWatchlists,
  updateWatchlist,
} from '@/api/watchlists';

export default function useWatchlists({ enabled = true } = {}) {
  const [watchlists, setWatchlists] = useState([]);
  const [isLoading, setIsLoading] = useState(enabled);
  const [errorMessage, setErrorMessage] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setIsLoading(false);
      return undefined;
    }

    const controller = new AbortController();

    async function load() {
      setIsLoading(true);
      setErrorMessage('');

      try {
        const data = await getWatchlists({ signal: controller.signal });
        setWatchlists(data.watchlists);
      } catch (error) {
        if (error.name !== 'AbortError') {
          setErrorMessage(error.message || '워치리스트를 불러오지 못했습니다.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, [enabled, retryCount]);

  const create = useCallback(async (name) => {
    const created = await createWatchlist(name);
    setWatchlists((current) => [...current, created]);
    return created;
  }, []);

  const update = useCallback(async (watchlistId, name) => {
    const updated = await updateWatchlist(watchlistId, name);
    setWatchlists((current) => current.map((watchlist) => (
      watchlist.watchlistId === watchlistId ? updated : watchlist
    )));
    return updated;
  }, []);

  const remove = useCallback(async (watchlistId) => {
    await deleteWatchlist(watchlistId);
    setWatchlists((current) => current.filter(
      (watchlist) => watchlist.watchlistId !== watchlistId,
    ));
  }, []);

  return {
    create,
    errorMessage,
    isLoading,
    remove,
    retry: () => setRetryCount((count) => count + 1),
    setWatchlists,
    update,
    watchlists,
  };
}
