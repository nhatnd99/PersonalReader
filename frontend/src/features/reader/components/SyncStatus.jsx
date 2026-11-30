import React from 'react'
import { useTranslation } from 'react-i18next'

const STATUS_DOT = {
  synced: '#22c55e',
  syncing: '#3b82f6',
  offline: '#f59e0b',
  error: '#ef4444',
}

export default function SyncStatus({ status = 'synced', provider = 'polling', onRetry }) {
  const { t } = useTranslation('common')

  const labelMap = {
    synced: t('status.synced'),
    syncing: t('status.syncing'),
    offline: t('status.offline'),
    error: t('status.syncError'),
  }

  const label = labelMap[status] || labelMap.synced
  const dot = STATUS_DOT[status] || STATUS_DOT.synced

  return (
    <button
      type="button"
      className="rf-reader-btn"
      onClick={onRetry}
      aria-label={label}
      title={`${label} (${provider === 'ably' ? 'Real-time' : 'Polling'})`}
      style={{ fontSize: '0.76rem' }}
    >
      <span
        style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          backgroundColor: dot,
          display: 'inline-block',
          flexShrink: 0,
        }}
      />
      <span className="rf-sync-label">{label}</span>
    </button>
  )
}
