import React, { useEffect } from 'react'
import { X } from 'lucide-react'
import Button from './Button.jsx'

export default function Modal({
  isOpen,
  onClose,
  title,
  description,
  maxWidth = '520px',
  footer = null,
  children,
}) {
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && onClose) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="rf-dialog-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose()
      }}
      role="presentation"
    >
      <div
        className="rf-dialog"
        style={{ '--dialog-max-width': maxWidth }}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="rf-dialog-header">
          <div style={{ minWidth: 0, flex: 1 }}>
            <h2 className="rf-dialog-title">{title}</h2>
            {description && <p className="rf-dialog-desc">{description}</p>}
          </div>
          {onClose && (
            <Button variant="icon" onClick={onClose} aria-label="Close dialog">
              <X size={18} strokeWidth={2} />
            </Button>
          )}
        </div>

        <div className="rf-dialog-body">{children}</div>

        {footer && <div className="rf-dialog-footer">{footer}</div>}
      </div>
    </div>
  )
}
