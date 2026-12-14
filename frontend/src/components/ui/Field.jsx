import { useId } from 'react';

/**
 * Campo de formulario accesible: asocia etiqueta, ayuda y error mediante
 * `htmlFor`, `aria-describedby` y `aria-invalid`. El control se recibe como
 * función para inyectarle esos atributos.
 */
export function FormField({ label, error, hint, className = '', children }) {
  const controlId = useId();
  const hintId = `${controlId}-hint`;
  const errorId = `${controlId}-error`;

  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`field ${className}`.trim()}>
      <label className="field__label" htmlFor={controlId}>
        {label}
      </label>
      {children({
        id: controlId,
        'aria-invalid': error ? 'true' : undefined,
        'aria-describedby': describedBy,
      })}
      {hint ? (
        <small id={hintId} className="field__hint">
          {hint}
        </small>
      ) : null}
      <small id={errorId} className="field__error" aria-live="polite">
        {error ?? ''}
      </small>
    </div>
  );
}
