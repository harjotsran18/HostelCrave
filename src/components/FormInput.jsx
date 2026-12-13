import { memo } from "react";

/**
 * FormInput — Reusable controlled input component.
 * Supports: text, tel, email, select, textarea.
 */
function FormInput({
  id,
  label,
  type = "text",
  name,
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  icon,
  options,
  rows,
  disabled = false,
  required = false,
  maxLength,
  className = "",
}) {
  const inputClass = `form-input ${error ? "input--error" : ""} ${className}`.trim();

  return (
    <div className="form-group">
      {label && (
        <label htmlFor={id} className="form-label">
          {icon && <span className="form-label-icon" aria-hidden="true">{icon}</span>}
          {label}
          {required && <span className="form-required" aria-hidden="true"> *</span>}
        </label>
      )}

      {type === "select" ? (
        <div className="input-wrapper">
          <select
            id={id}
            name={name}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            className={inputClass}
            disabled={disabled}
            aria-describedby={error ? `${id}-error` : undefined}
            aria-invalid={!!error}
            required={required}
          >
            {options?.map(({ value: v, label: l }) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
          <span className="input-arrow" aria-hidden="true">▾</span>
        </div>
      ) : type === "textarea" ? (
        <textarea
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          className={inputClass}
          disabled={disabled}
          rows={rows || 4}
          maxLength={maxLength}
          aria-describedby={error ? `${id}-error` : undefined}
          aria-invalid={!!error}
          required={required}
        />
      ) : (
        <input
          id={id}
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          className={inputClass}
          disabled={disabled}
          maxLength={maxLength}
          aria-describedby={error ? `${id}-error` : undefined}
          aria-invalid={!!error}
          required={required}
        />
      )}

      {error && (
        <span id={`${id}-error`} className="form-error" role="alert">
          ⚠ {error}
        </span>
      )}
    </div>
  );
}

export default memo(FormInput);
