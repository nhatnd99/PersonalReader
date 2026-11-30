import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BookOpen, Eye, Pencil, Trash2 } from 'lucide-react'
import { formatBytes, formatDate } from '../utils/formatters.js'

export default function BookListItem({ book, onSelect, onEdit, onDelete }) {
  const { t } = useTranslation('library')
  const navigate = useNavigate()
  const file = book.files?.[0]
  const metaSummary = book.totalPages
    ? `${t('book.pages', { count: book.totalPages })} • ${t('book.words', {
        count: (book.totalWords || 0).toLocaleString(),
      })}`
    : file
    ? formatBytes(file.fileSize)
    : '—'

  const isReady = book.processingStatus === 'COMPLETED' || book.status === 'ready'

  return (
    <div
      className="rf-book-list-item"
      onClick={() => onSelect && onSelect(book)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect && onSelect(book)
        }
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flex: 1, minWidth: 0 }}>
        <div className="rf-stat-icon" style={{ width: '38px', height: '38px' }}>
          <BookOpen size={18} strokeWidth={1.9} />
        </div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span
              style={{
                fontWeight: 600,
                fontSize: '0.94rem',
                color: 'var(--rf-text)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: '100%',
              }}
              title={book.title}
            >
              {book.title}
            </span>
            <span className={`rf-badge ${isReady ? 'rf-badge--success' : 'rf-badge--warning'}`}>
              {isReady ? t('book.statusReady') : t('book.statusProcessing')}
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', fontSize: '0.78rem', color: 'var(--rf-text-secondary)', marginTop: '0.2rem' }}>
            <span>{book.author || 'Unknown Author'}</span>
            <span>•</span>
            <span>{metaSummary}</span>
            <span>•</span>
            <span>{formatDate(book.createdAt)}</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexShrink: 0 }} onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="rf-icon-btn"
          onClick={() => navigate(`/reader/${book.id}`)}
          title={t('book.readNow')}
          aria-label={`Open ${book.title}`}
        >
          <BookOpen size={15} />
        </button>
        <button
          type="button"
          className="rf-icon-btn"
          onClick={() => onSelect && onSelect(book)}
          title={t('book.details')}
          aria-label={`View ${book.title}`}
        >
          <Eye size={15} />
        </button>
        <button
          type="button"
          className="rf-icon-btn"
          onClick={() => onEdit && onEdit(book)}
          title={t('book.edit')}
          aria-label={`Edit ${book.title}`}
        >
          <Pencil size={15} />
        </button>
        <button
          type="button"
          className="rf-icon-btn danger"
          onClick={() => onDelete && onDelete(book)}
          title={t('book.delete')}
          aria-label={`Delete ${book.title}`}
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  )
}
