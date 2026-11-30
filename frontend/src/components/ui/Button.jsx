import React from 'react'
import { Loader2 } from 'lucide-react'

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  children,
  ...props
}) {
  const sizeClass = variant === 'icon' ? 'rf-btn--icon' : `rf-btn--${size}`
  const variantClass = `rf-btn--${variant === 'icon' ? 'ghost' : variant}`

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`rf-btn ${variantClass} ${sizeClass} ${className}`.trim()}
      {...props}
    >
      {loading && <Loader2 size={16} strokeWidth={2} className="rf-spin" aria-hidden="true" />}
      {children}
    </button>
  )
}
