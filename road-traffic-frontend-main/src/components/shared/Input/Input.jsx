import React from 'react';
import './Input.css';

/**
 * Input — shared text/number/date/tel/email input component.
 *
 * Props:
 *   label     — string, shown above the input
 *   hint      — string, shown below the input (helper text)
 *   error     — string, shown below the input (error replaces hint)
 *   required  — boolean, adds * indicator to label
 *   id        — string (auto-generated from label if omitted)
 *   className — additional classes applied to the wrapper
 *   inputClassName — additional classes applied to the <input>
 *
 * All other props (type, value, onChange, placeholder, disabled, etc.)
 * are forwarded to the underlying <input>.
 */
function Input({
  label,
  hint,
  error,
  required = false,
  id,
  className = '',
  inputClassName = '',
  ...inputProps
}) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  const fieldClasses = [
    'input-field',
    error ? 'input-field--error' : '',
    inputClassName,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`input-wrapper ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className={`input-label${required ? ' input-label--required' : ''}`}
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={fieldClasses}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={
          error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
        }
        required={required}
        {...inputProps}
      />
      {error && (
        <span id={`${inputId}-error`} className="input-error-text" role="alert">
          {error}
        </span>
      )}
      {!error && hint && (
        <span id={`${inputId}-hint`} className="input-hint">
          {hint}
        </span>
      )}
    </div>
  );
}

export default Input;
