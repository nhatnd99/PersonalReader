import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BookOpen, MoreVertical, Eye, Pencil, Trash2 } from 'lucide-react'
import { formatBytes, formatDate } from '../utils/formatters.js'
import Button from '../../../components/ui/Button.jsx'

export default function BookCard({ book, onSelect, onEdit, onDelete }) {
  const { t } = useTranslation('library')
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const file = book.files?.[0]

  const metaSummary = book.totalPages
    ? `${t('book.pages', { count: book.totalPages })} • ${t('book.words', {
        count: (book.totalWords || 0).toLocaleString(),
      })}`
    : file
    ? formatBytes(file.fileSize)
    : '—'

  const isReady = book.processingStatus === 'COMPLETED' || book.status === 'ready'
  const statusLabel = isReady ? t('book.statusReady') : t('book.statusProcessing')

  return (
    <div
      className="rf-book-card"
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
      <div className="rf-book-cover">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <span className={`rf-badge ${isReady ? 'rf-badge--success' : 'rf-badge--warning'}`}>
            {statusLabel}
          </span>

          <div style={{ position: 'relative' }} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="rf-icon-btn"
              onClick={() => setMenuOpen(!menuOpen)}
              title="Book actions"
              aria-label={`Actions for ${book.title}`}
            >
              <MoreVertical size={16} strokeWidth={2} />
            </button>

            {menuOpen && (
              <>
                <div
                  style={{ position: 'fixed', inset: 0, zIndex: 10 }}
                  onClick={() => setMenuOpen(false)}
                />
                <div className="rf-user-dropdown" style={{ width: '175px', zIndex: 20 }}>
                  <button
                    type="button"
                    className="rf-dropdown-item"
                    onClick={() => {
                      setMenuOpen(false)
                      navigate(`/reader/${book.id}`)
                    }}
                  >
                    <BookOpen size={15} />
                    {t('book.readNow')}
                  </button>
                  <button
                    type="button"
                    className="rf-dropdown-item"
                    onClick={() => {
                      setMenuOpen(false)
                      onSelect && onSelect(book)
                    }}
                  >
                    <Eye size={15} />
                    {t('book.details')}
                  </button>
                  <button
                    type="button"
                    className="rf-dropdown-item"
                    onClick={() => {
                      setMenuOpen(false)
                      onEdit && onEdit(book)
                    }}
                  >
                    <Pencil size={15} />
                    {t('book.edit')}
                  </button>
                  <button
                    type="button"
                    className="rf-dropdown-item danger"
                    onClick={() => {
                      setMenuOpen(false)
                      onDelete && onDelete(book)
                    }}
                  >
                    <Trash2 size={15} />
                    {t('book.delete')}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="rf-book-cover-emblem" aria-hidden="true">
          <BookOpen size={22} strokeWidth={1.8} />
        </div>
        <div />
      </div>

      <div className="rf-book-body">
        <h3 className="rf-book-title" title={book.title}>
          {book.title}
        </h3>
        <p className="rf-book-author">{book.author || 'Unknown Author'}</p>

        <div className="rf-book-meta">
          <span>{metaSummary}</span>
          <span>{formatDate(book.createdAt)}</span>
        </div>

        <div className="rf-book-actions-row" onClick={(e) => e.stopPropagation()}>
          <Button
            variant="primary"
            size="sm"
            style={{ flex: 1 }}
            onClick={() => navigate(`/reader/${book.id}`)}
          >
            <BookOpen size={15} strokeWidth={2} />
            {t('book.readNow')}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onSelect && onSelect(book)}
          >
            {t('book.details')}
          </Button>
        </div>
      </div>
    </div>
  )
}
