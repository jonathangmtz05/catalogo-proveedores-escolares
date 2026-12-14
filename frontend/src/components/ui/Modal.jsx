import { useEffect, useRef } from 'react';

const FOCUSABLES = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

/**
 * Diálogo modal accesible: atrapa el foco, cierra con `Escape`, bloquea el
 * scroll del documento y devuelve el foco al elemento que lo abrió.
 */
export function Modal({
  open,
  labelledBy,
  describedBy,
  onClose,
  busy = false,
  className = '',
  children,
}) {
  const dialogRef = useRef(null);
  const previousFocus = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return undefined;

    previousFocus.current = document.activeElement;

    const dialog = dialogRef.current;
    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const enfocables = () =>
      Array.from(dialog?.querySelectorAll(FOCUSABLES) ?? []).filter(
        (elemento) => elemento.getAttribute('aria-hidden') !== 'true'
      );

    (dialog?.querySelector('[data-autofocus]') ?? enfocables()[0] ?? dialog)?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !busy) {
        event.preventDefault();
        onCloseRef.current?.();
        return;
      }

      if (event.key !== 'Tab') return;

      const elementos = enfocables();

      if (elementos.length === 0) return;

      const primero = elementos[0];
      const ultimo = elementos[elementos.length - 1];

      if (event.shiftKey && document.activeElement === primero) {
        event.preventDefault();
        ultimo.focus();
      } else if (!event.shiftKey && document.activeElement === ultimo) {
        event.preventDefault();
        primero.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = overflowPrevio;

      if (previousFocus.current instanceof HTMLElement) {
        previousFocus.current.focus();
      }
    };
  }, [open, busy]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) {
          onCloseRef.current?.();
        }
      }}
    >
      <div
        ref={dialogRef}
        className={`modal ${className}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        tabIndex={-1}
      >
        {children}
      </div>
    </div>
  );
}
