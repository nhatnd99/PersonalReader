import React from 'react'
import { usePwaUpdate } from './PwaUpdateContext.jsx'

export default function UpdateNotification() {
  const { needRefresh, isUpdating, updateError, applyUpdate, dismissUpdate } = usePwaUpdate()

  if (!needRefresh) return null

  return (
    <div
      className="rf-update-toast"
      role="dialog"
      aria-live="polite"
      aria-label="Application update available"
    >
      <div className="rf-update-toast-header">
        <span aria-hidden="true" style={{ fontSize: '1.15rem', lineHeight: 1 }}>
          ✨
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 className="rf-update-toast-title">A new version is available!</h3>
          <p className="rf-update-toast-desc">
            We&apos;ve improved your reading experience and fixed some issues. Update now to get the latest version.
          </p>
        </div>
      </div>

      {updateError && (
        <div className="rf-update-toast-error" role="alert">
          {updateError}
        </div>
      )}

      <div className="rf-update-toast-actions">
        <button
          type="button"
          className="rf-update-btn-secondary"
          onClick={dismissUpdate}
          disabled={isUpdating}
        >
          Later
        </button>
        <button
          type="button"
          className="rf-update-btn-primary"
          onClick={applyUpdate}
          disabled={isUpdating}
        >
          {isUpdating ? 'Updating…' : 'Update Now'}
        </button>
      </div>
    </div>
  )
}
