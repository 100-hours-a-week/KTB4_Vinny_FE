import { useEffect, useRef } from 'react';
import styles from '@/components/dialog/Dialog.module.scss';

export default function Dialog({
  children,
  className = '',
  initialFocusRef,
  isDismissible = true,
  onClose,
  open,
  ...props
}) {
  const dialogRef = useRef(null);
  const restoreFocusRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (open && !dialog.open) {
      restoreFocusRef.current = document.activeElement;
      dialog.showModal();
      initialFocusRef?.current?.focus({ preventScroll: true });
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [initialFocusRef, open]);

  useEffect(() => () => {
    restoreFocusRef.current?.focus?.({ preventScroll: true });
  }, []);

  const handleCancel = (event) => {
    event.preventDefault();
    if (isDismissible) onClose();
  };

  const handleBackdropClick = (event) => {
    const rect = dialogRef.current.getBoundingClientRect();
    const isOutside = (
      event.clientX < rect.left
      || event.clientX > rect.right
      || event.clientY < rect.top
      || event.clientY > rect.bottom
    );

    if (isOutside && isDismissible) onClose();
  };

  return (
    <dialog
      {...props}
      className={`${styles.dialog} ${className}`}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      ref={dialogRef}
    >
      {children}
    </dialog>
  );
}
