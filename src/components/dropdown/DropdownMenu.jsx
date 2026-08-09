import { useEffect, useRef, useState } from 'react';
import styles from '@/components/dropdown/DropdownMenu.module.scss';

export default function DropdownMenu({
  ariaLabel,
  className = '',
  disabled = false,
  items,
  menuClassName = '',
  trigger,
  triggerClassName = '',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const hasSelection = items.some((item) => 'selected' in item);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const closeMenu = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', closeMenu);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', closeMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className={`${styles.container} ${className}`} ref={containerRef}>
      <button
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label={ariaLabel}
        className={triggerClassName}
        disabled={disabled}
        onClick={() => setIsOpen((open) => !open)}
        ref={triggerRef}
        type="button"
      >
        {trigger}
      </button>
      {isOpen ? (
        <div className={`${styles.menu} ${menuClassName}`} role="menu">
          {items.map((item) => (
            <button
              aria-checked={hasSelection ? Boolean(item.selected) : undefined}
              className={item.tone === 'danger' ? styles.dangerItem : undefined}
              key={item.value}
              onClick={() => {
                setIsOpen(false);
                item.onSelect();
              }}
              role={hasSelection ? 'menuitemradio' : 'menuitem'}
              type="button"
            >
              <span>{item.label}</span>
              {hasSelection && item.selected ? <CheckIcon /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" className={styles.checkIcon} viewBox="0 0 20 20">
      <path d="m4.5 10 3.5 3.5 7.5-8" />
    </svg>
  );
}
