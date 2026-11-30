import React from 'react'

export function FormField({ label, htmlFor, helperText, error, children }) {
  return (
    <div className="rf-field">
      {label && (
        <label className="rf-field-label" htmlFor={htmlFor}>
          {label}
        </label>
      )}
      {children}
      {error ? (
        <span className="rf-field-error" role="alert">
          {error}
        </span>
      ) : helperText ? (
        <span className="rf-field-helper">{helperText}</span>
      ) : null}
    </div>
  )
}

export function Input({ error, className = '', ...props }) {
  return <input className={`rf-input ${error ? 'rf-input--error' : ''} ${className}`.trim()} {...props} />
}

export function Textarea({ error, className = '', ...props }) {
  return (
    <textarea
      className={`rf-textarea ${error ? 'rf-input--error' : ''} ${className}`.trim()}
      {...props}
    />
  )
}

export function Select({ error, className = '', children, ...props }) {
  return (
    <select className={`rf-select ${error ? 'rf-input--error' : ''} ${className}`.trim()} {...props}>
      {children}
    </select>
  )
}
