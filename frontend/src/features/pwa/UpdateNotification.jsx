import React from 'react'
import { useTranslation } from 'react-i18next'
import { Sparkles } from 'lucide-react'
import { usePwaUpdate } from './PwaUpdateContext.jsx'

export default function UpdateNotification() {
  const { t } = useTranslation('common')
  const { needRefresh, isUpdating, updateError, applyUpdate, dismissUpdate } = usePwaUpdate()

  if (!needRefresh) return null

  return (
    <div
      className="rf-update-toast"
      role="dialog"
      aria-live="polite"
      aria-label={t('pwa.updateTitle')}
    >
      <div className="rf-update-toast-header">
        <span
          aria-hidden="true"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            background: 'rgba(96, 165, 250, 0.18)',
            color: '#93c5fd',
            flexShrink: 0,
          }}
        >
          <Sparkles size={17} strokeWidth={2} />
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 className="rf-update-toast-title">{t('pwa.updateTitle')}</h3>
          <p className="rf-update-toast-desc">{t('pwa.updateDesc')}</p>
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
          {t('actions.later')}
        </button>
        <button
          type="button"
          className="rf-update-btn-primary"
          onClick={applyUpdate}
          disabled={isUpdating}
        >
          {isUpdating ? t('actions.updating') : t('actions.updateNow')}
        </button>
      </div>
    </div>
  )
}
