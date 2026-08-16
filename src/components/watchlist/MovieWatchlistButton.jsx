import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '@/components/button/Button';
import ConfirmDialog from '@/components/dialog/ConfirmDialog';
import Toast from '@/components/toast/Toast';
import WatchlistPickerDialog from '@/components/watchlist/WatchlistPickerDialog';
import { useAuth } from '@/context/auth-context';
import useToast from '@/hooks/useToast';
import { saveLoginRedirectPath } from '@/utils/authRedirect';
import styles from '@/components/watchlist/MovieWatchlistButton.module.scss';

export default function MovieWatchlistButton({ movie, onMovieChange }) {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const [isLoginDialogOpen, setIsLoginDialogOpen] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const { closeToast, showError, showSuccess, toast } = useToast();

  const handleOpen = () => {
    if (!isLoggedIn) {
      setIsLoginDialogOpen(true);
      return;
    }
    setIsPickerOpen(true);
  };

  const handleLogin = () => {
    saveLoginRedirectPath(`/movies/${movie.tmdbMovieId}`);
    navigate('/login');
  };

  return (
    <>
      <Button
        aria-haspopup="dialog"
        className={movie.watchlisted ? styles.activeButton : styles.button}
        onClick={handleOpen}
        variant="secondary"
      >
        <BookmarkIcon filled={movie.watchlisted} />
        {movie.watchlisted ? '워치리스트에 저장됨' : '워치리스트에 추가'}
      </Button>

      {isPickerOpen ? (
        <WatchlistPickerDialog
          movie={movie}
          onClose={() => setIsPickerOpen(false)}
          onError={showError}
          onMovieChange={onMovieChange}
          onSuccess={showSuccess}
          open
        />
      ) : null}
      {isLoginDialogOpen ? (
        <ConfirmDialog
          description="로그인 후 워치리스트에 영화를 저장할 수 있습니다."
          onCancel={() => setIsLoginDialogOpen(false)}
          onConfirm={handleLogin}
          open
          title="로그인이 필요합니다"
          confirmLabel="로그인하기"
        />
      ) : null}
      {toast ? (
        <Toast onClose={closeToast} variant={toast.variant}>{toast.message}</Toast>
      ) : null}
    </>
  );
}

function BookmarkIcon({ filled }) {
  return (
    <svg aria-hidden="true" className={styles.icon} viewBox="0 0 24 24">
      <path d="M6.5 4.5A1.5 1.5 0 0 1 8 3h8a1.5 1.5 0 0 1 1.5 1.5V21L12 17.5 6.5 21Z" fill={filled ? 'currentColor' : 'none'} />
    </svg>
  );
}
