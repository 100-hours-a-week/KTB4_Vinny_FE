import { useState } from 'react';
import Button from '@/components/button/Button';
import { WATCHLIST_NAME_MAX_LENGTH } from '@/schema/watchlist';
import styles from '@/components/watchlist/WatchlistCreateForm.module.scss';

export default function WatchlistCreateForm({ onCreate }) {
  const [errorMessage, setErrorMessage] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setIsCreating(true);
    try {
      await onCreate(name);
      setName('');
    } catch (error) {
      setErrorMessage(error.message || '워치리스트를 만들지 못했습니다.');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label htmlFor="watchlist-name">새 목록</label>
      <input
        autoComplete="off"
        id="watchlist-name"
        maxLength={WATCHLIST_NAME_MAX_LENGTH}
        onChange={(event) => setName(event.target.value)}
        placeholder="목록 이름"
        value={name}
      />
      {errorMessage ? <p role="alert">{errorMessage}</p> : null}
      <Button disabled={isCreating} fullWidth size="small" type="submit">목록 만들기</Button>
    </form>
  );
}
