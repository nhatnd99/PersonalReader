import React from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, ListTree, Bookmark, Type } from 'lucide-react'
import SyncStatus from './SyncStatus.jsx'

export default function ReaderHeader({
  bookTitle,
  readingPercentage,
  tocOpen,
  onToggleToc,
  toolsOpen,
  onToggleTools,
  settingsOpen,
  onToggleSettings,
  syncStatus,
  syncProvider,
  onSyncRetry,
}) {
  const { t } = useTranslation('reader')

  return (
    <header className="rf-reader-header">
      <div className="rf-reader-header-left">
        <Link
          to="/"
          className="rf-reader-btn"
          style={{ textDecoration: 'none' }}
          title={t('header.library')}
          aria-label={t('header.library')}
        >
          <ArrowLeft size={16} strokeWidth={2} />
          <span className="rf-reader-btn-label">{t('header.library')}</span>
        </Link>

        <h1 className="rf-reader-book-title" title={bookTitle}>
          {bookTitle}
        </h1>
      </div>

      <div className="rf-reader-header-right">
        <span className="rf-progress-pill" title={t('header.percentRead', { percent: Math.round(readingPercentage || 0) })}>
          {Math.round(readingPercentage || 0)}%
        </span>

        <button
          type="button"
          className={`rf-reader-btn ${tocOpen ? 'active' : ''}`}
          onClick={onToggleToc}
          aria-expanded={tocOpen}
          title={t('header.toc')}
          aria-label={t('header.toc')}
        >
          <ListTree size={16} strokeWidth={2} />
          <span className="rf-reader-btn-label">{t('header.toc')}</span>
        </button>

        <button
          type="button"
          className={`rf-reader-btn ${toolsOpen ? 'active' : ''}`}
          onClick={onToggleTools}
          aria-expanded={toolsOpen}
          title={t('header.tools')}
          aria-label={t('header.tools')}
        >
          <Bookmark size={16} strokeWidth={2} />
          <span className="rf-reader-btn-label">{t('header.tools')}</span>
        </button>

        <button
          type="button"
          className={`rf-reader-btn ${settingsOpen ? 'active' : ''}`}
          onClick={onToggleSettings}
          aria-expanded={settingsOpen}
          title={t('header.settings')}
          aria-label={t('header.settings')}
        >
          <Type size={16} strokeWidth={2} />
        </button>

        <SyncStatus status={syncStatus} provider={syncProvider} onRetry={onSyncRetry} />
      </div>
    </header>
  )
}
