import { useState } from 'react';
import Button from '@/components/button/Button';
import { WATCHLIST_NAME_MAX_LENGTH } from '@/schema/watchlist';
import styles from '@/components/watchlist/WatchlistHeader.module.scss';

export default function WatchlistHeader({
  name,
  onDelete,
  onRename,
}) {
  const [isRenaming, setIsRenaming] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [renameError, setRenameError] = useState('');
  const [renameName, setRenameName] = useState('');

  const startRename = () => {
    setRenameName(name);
    setRenameError('');
    setIsRenaming(true);
  };

  const cancelRename = () => {
    setRenameError('');
    setIsRenaming(false);
  };

  const saveRename = async () => {
    setRenameError('');
    setIsSaving(true);
    try {
      await onRename(renameName);
      setIsRenaming(false);
    } catch (error) {
      setRenameError(error.message || '이름을 변경하지 못했습니다.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className={styles.contentHeader}>
      {isRenaming ? (
        <div className={styles.renameField}>
          <input
            aria-label="변경할 워치리스트 이름"
            autoComplete="off"
            disabled={isSaving}
            maxLength={WATCHLIST_NAME_MAX_LENGTH}
            onChange={(event) => setRenameName(event.target.value)}
            value={renameName}
          />
          {renameError ? <p role="alert">{renameError}</p> : null}
        </div>
      ) : <h2>{name}</h2>}
      <div className={styles.headerActions}>
        {isRenaming ? (
          <>
            <Button disabled={isSaving} onClick={cancelRename} size="small" variant="ghost">취소</Button>
            <Button disabled={isSaving} onClick={saveRename} size="small" variant="secondary">저장</Button>
          </>
        ) : (
          <Button onClick={startRename} size="small" variant="secondary">이름 변경</Button>
        )}
        <Button disabled={isSaving} onClick={onDelete} size="small" variant="danger">삭제</Button>
      </div>
    </div>
  );
}
