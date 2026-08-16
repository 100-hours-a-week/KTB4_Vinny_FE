import { useId, useRef } from 'react';
import Button from '@/components/button/Button';
import Dialog from '@/components/dialog/Dialog';
import styles from '@/components/dialog/ConfirmDialog.module.scss';

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = '확인',
  cancelLabel = '취소',
  showCancel = true,
  isPending = false,
  onCancel,
  onConfirm,
}) {
  const titleRef = useRef(null);
  const generatedId = useId();
  const titleId = `confirm-dialog-title-${generatedId}`;
  const descriptionId = `confirm-dialog-description-${generatedId}`;

  return (
    <Dialog
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      className={styles.dialog}
      initialFocusRef={titleRef}
      isDismissible={!isPending && (showCancel || Boolean(onCancel))}
      onClose={onCancel ?? onConfirm}
      open={open}
    >
      <h2 id={titleId} ref={titleRef} tabIndex={-1}>{title}</h2>
      <p id={descriptionId}>{description}</p>
      <div className={`${styles.actions} ${!showCancel ? styles.singleAction : ''}`}>
        {showCancel ? (
          <Button
            className={`${styles.button} ${styles.cancelButton}`}
            variant="secondary"
            disabled={isPending}
            onClick={onCancel ?? onConfirm}
          >
            {cancelLabel}
          </Button>
        ) : null}
        <Button
          className={styles.button}
          disabled={isPending}
          onClick={onConfirm}
        >
          {isPending ? '처리 중...' : confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}
