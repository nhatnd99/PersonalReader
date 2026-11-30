import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Search,
  LayoutGrid,
  List,
  Plus,
  BookOpen,
  CheckCircle2,
  Clock,
  Sparkles,
  Loader2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { useAuth } from '../../auth/hooks/useAuth.js'
import { BooksService } from '../services/books.service.js'
import BookCard from '../components/BookCard.jsx'
import BookListItem from '../components/BookListItem.jsx'
import BookUploadModal from '../components/BookUploadModal.jsx'
import BookDetailsModal from '../components/BookDetailsModal.jsx'
import BookEditModal from '../components/BookEditModal.jsx'
import BookDeleteModal from '../components/BookDeleteModal.jsx'
import Button from '../../../components/ui/Button.jsx'
import { Select } from '../../../components/ui/FormField.jsx'

export default function LibraryView() {
  const { t } = useTranslation(['library', 'common'])
  const { user } = useAuth()

  const [books, setBooks] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 1 })
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [sort, setSort] = useState('newest')
  const [statusFilter, setStatusFilter] = useState('all')
  const [viewMode, setViewMode] = useState('grid')
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [notification, setNotification] = useState('')

  const [isUploadOpen, setIsUploadOpen] = useState(false)
  const [uploadQueue, setUploadQueue] = useState([])
  const [selectedBook, setSelectedBook] = useState(null)
  const [editingBook, setEditingBook] = useState(null)
  const [deletingBook, setDeletingBook] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
      setPagination((prev) => ({ ...prev, page: 1 }))
    }, 300)
    return () => clearTimeout(timer)
  }, [search])

  const fetchBooks = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage('')

    try {
      const data = await BooksService.listBooks({
        page: pagination.page,
        limit: pagination.limit,
        search: debouncedSearch || undefined,
        sort,
      })

      setBooks(data.books || [])
      setPagination(data.pagination)
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Failed to load library.'
      setErrorMessage(msg)
    } finally {
      setIsLoading(false)
    }
  }, [pagination.page, pagination.limit, debouncedSearch, sort])

  useEffect(() => {
    fetchBooks()
  }, [fetchBooks])

  const showNotification = (msg) => {
    setNotification(msg)
    setTimeout(() => setNotification(''), 4000)
  }

  const handleDownload = async (book) => {
    try {
      showNotification(`Preparing download for "${book.title}"…`)
      const { downloadUrl } = await BooksService.getDownloadUrl(book.id)
      const a = document.createElement('a')
      a.href = downloadUrl
      a.download = book.originalFileName || `${book.title}.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to generate download link.'
      setErrorMessage(msg)
    }
  }

  const handleUploadSuccess = (newBook) => {
    showNotification(t('library:upload.success', { title: newBook.title }))
    fetchBooks()
  }

  const handleBookUpdated = (updatedBook) => {
    setBooks((prev) => prev.map((b) => (b.id === updatedBook.id ? updatedBook : b)))
    showNotification(`"${updatedBook.title}" updated.`)
  }

  const handleBookDeleted = () => {
    showNotification('Book deleted successfully.')
    fetchBooks()
  }

  const activeUploadsCount = uploadQueue.filter((i) =>
    ['uploading', 'processing'].includes(i.status)
  ).length

  const filteredBooks = useMemo(() => {
    if (statusFilter === 'all') return books
    if (statusFilter === 'ready') {
      return books.filter((b) => b.processingStatus === 'COMPLETED' || b.status === 'ready')
    }
    return books.filter((b) => b.processingStatus !== 'COMPLETED' && b.status !== 'ready')
  }, [books, statusFilter])

  const readyCount = useMemo(
    () => books.filter((b) => b.processingStatus === 'COMPLETED' || b.status === 'ready').length,
    [books]
  )
  const processingCount = Math.max(0, books.length - readyCount)

  return (
    <div>
      {notification && (
        <div className="rf-toast-banner" role="status">
          <Sparkles size={16} strokeWidth={2} style={{ color: '#93c5fd', flexShrink: 0 }} />
          <span>{notification}</span>
        </div>
      )}

      {!isUploadOpen && activeUploadsCount > 0 && (
        <button
          type="button"
          className="rf-toast-banner"
          style={{ cursor: 'pointer', border: '1px solid rgba(255,255,255,0.16)' }}
          onClick={() => setIsUploadOpen(true)}
        >
          <Loader2 size={16} className="rf-spin" />
          <span>{t('library:upload.processing')} ({activeUploadsCount})</span>
        </button>
      )}

      {/* Welcome & Stats */}
      <div className="rf-page-intro">
        <h2 className="rf-page-heading">
          {t('library:dashboard.welcome', { name: user?.displayName || 'Reader' })}
        </h2>
        <p className="rf-page-subheading">{t('library:dashboard.subtitle')}</p>
      </div>

      <div className="rf-stats-grid">
        <div className="rf-stat-card">
          <div className="rf-stat-icon">
            <BookOpen size={20} strokeWidth={1.9} />
          </div>
          <div>
            <div className="rf-stat-value">{pagination?.total ?? books.length}</div>
            <div className="rf-stat-label">{t('library:dashboard.totalBooks')}</div>
          </div>
        </div>
        <div className="rf-stat-card">
          <div className="rf-stat-icon" style={{ backgroundColor: 'var(--rf-success-soft)', color: 'var(--rf-success-text)' }}>
            <CheckCircle2 size={20} strokeWidth={1.9} />
          </div>
          <div>
            <div className="rf-stat-value">{readyCount}</div>
            <div className="rf-stat-label">{t('library:toolbar.filterReady')}</div>
          </div>
        </div>
        <div className="rf-stat-card">
          <div className="rf-stat-icon" style={{ backgroundColor: 'var(--rf-warning-soft)', color: 'var(--rf-warning-text)' }}>
            <Clock size={20} strokeWidth={1.9} />
          </div>
          <div>
            <div className="rf-stat-value">{processingCount}</div>
            <div className="rf-stat-label">{t('library:toolbar.filterProcessing')}</div>
          </div>
        </div>
      </div>

      {/* Action Toolbar */}
      <div className="rf-toolbar">
        <div className="rf-search-box">
          <Search size={16} strokeWidth={2} className="rf-search-icon" aria-hidden="true" />
          <input
            type="text"
            className="rf-search-input"
            placeholder={t('library:toolbar.searchPlaceholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label={t('library:toolbar.searchPlaceholder')}
          />
        </div>

        <div className="rf-toolbar-controls">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label={t('library:toolbar.filterAll')}
            style={{ width: 'auto', minWidth: '130px' }}
          >
            <option value="all">{t('library:toolbar.filterAll')}</option>
            <option value="ready">{t('library:toolbar.filterReady')}</option>
            <option value="processing">{t('library:toolbar.filterProcessing')}</option>
          </Select>

          <Select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort books"
            style={{ width: 'auto', minWidth: '140px' }}
          >
            <option value="newest">{t('library:toolbar.sortNewest')}</option>
            <option value="oldest">{t('library:toolbar.sortOldest')}</option>
            <option value="title">{t('library:toolbar.sortTitle')}</option>
          </Select>

          <div className="rf-view-toggle">
            <button
              type="button"
              className={`rf-view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              title={t('library:toolbar.gridView')}
              aria-label={t('library:toolbar.gridView')}
            >
              <LayoutGrid size={17} strokeWidth={2} />
            </button>
            <button
              type="button"
              className={`rf-view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
              title={t('library:toolbar.listView')}
              aria-label={t('library:toolbar.listView')}
            >
              <List size={17} strokeWidth={2} />
            </button>
          </div>

          <Button variant="primary" onClick={() => setIsUploadOpen(true)}>
            <Plus size={17} strokeWidth={2.2} />
            <span>{t('library:toolbar.uploadBook')}</span>
          </Button>
        </div>
      </div>

      {/* Error State */}
      {errorMessage && (
        <div
          className="rf-card"
          style={{
            padding: '0.9rem 1.1rem',
            backgroundColor: 'var(--rf-error-soft)',
            borderColor: 'var(--rf-error)',
            color: 'var(--rf-error-text)',
            marginBottom: '1.25rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            flexWrap: 'wrap',
          }}
          role="alert"
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', fontWeight: 500 }}>
            <AlertCircle size={17} />
            {errorMessage}
          </span>
          <Button variant="destructive" size="sm" onClick={fetchBooks}>
            {t('common:actions.retry')}
          </Button>
        </div>
      )}

      {/* Main Content */}
      {isLoading ? (
        <div className="rf-books-grid" aria-busy="true" aria-label={t('common:status.loading')}>
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="rf-card" style={{ padding: '1.15rem', minHeight: '230px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: 'var(--rf-surface-2)', marginBottom: '1rem' }} />
              <div style={{ width: '80%', height: '16px', borderRadius: '6px', backgroundColor: 'var(--rf-surface-2)', marginBottom: '0.6rem' }} />
              <div style={{ width: '55%', height: '13px', borderRadius: '6px', backgroundColor: 'var(--rf-surface-2)' }} />
            </div>
          ))}
        </div>
      ) : filteredBooks.length === 0 ? (
        <div className="rf-empty-state">
          <div className="rf-empty-icon">
            <BookOpen size={24} strokeWidth={1.9} />
          </div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--rf-text)', margin: '0 0 0.45rem 0' }}>
            {debouncedSearch || statusFilter !== 'all'
              ? t('library:empty.searchEmptyTitle')
              : t('library:empty.title')}
          </h3>
          <p style={{ color: 'var(--rf-text-secondary)', fontSize: '0.88rem', margin: '0 auto 1.25rem', maxWidth: '420px' }}>
            {debouncedSearch || statusFilter !== 'all'
              ? t('library:empty.searchEmptyDesc')
              : t('library:empty.description')}
          </p>
          {!debouncedSearch && statusFilter === 'all' && (
            <Button variant="primary" onClick={() => setIsUploadOpen(true)}>
              <Plus size={17} strokeWidth={2.2} />
              {t('library:empty.cta')}
            </Button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        <div className="rf-books-grid">
          {filteredBooks.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              onSelect={(b) => setSelectedBook(b)}
              onDownload={handleDownload}
              onEdit={(b) => setEditingBook(b)}
              onDelete={(b) => setDeletingBook(b)}
            />
          ))}
        </div>
      ) : (
        <div className="rf-book-list">
          {filteredBooks.map((book) => (
            <BookListItem
              key={book.id}
              book={book}
              onSelect={(b) => setSelectedBook(b)}
              onDownload={handleDownload}
              onEdit={(b) => setEditingBook(b)}
              onDelete={(b) => setDeletingBook(b)}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!isLoading && pagination.totalPages > 1 && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '1rem',
            marginTop: '2rem',
            paddingTop: '1rem',
            borderTop: '1px solid var(--rf-border)',
          }}
        >
          <Button
            variant="outline"
            size="sm"
            disabled={pagination.page <= 1}
            onClick={() => setPagination((prev) => ({ ...prev, page: prev.page - 1 }))}
          >
            <ChevronLeft size={16} />
            {t('common:actions.previous')}
          </Button>
          <span style={{ fontSize: '0.84rem', color: 'var(--rf-text-secondary)', fontWeight: 500 }}>
            {pagination.page} / {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => setPagination((prev) => ({ ...prev, page: prev.page + 1 }))}
          >
            {t('common:actions.next')}
            <ChevronRight size={16} />
          </Button>
        </div>
      )}

      {/* Modals */}
      <BookUploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onMinimize={() => setIsUploadOpen(false)}
        onUploadSuccess={handleUploadSuccess}
        onQueueChange={setUploadQueue}
      />

      <BookDetailsModal
        book={selectedBook}
        isOpen={Boolean(selectedBook)}
        onClose={() => setSelectedBook(null)}
        onDownload={handleDownload}
        onEdit={(b) => setEditingBook(b)}
        onDelete={(b) => setDeletingBook(b)}
      />

      <BookEditModal
        book={editingBook}
        isOpen={Boolean(editingBook)}
        onClose={() => setEditingBook(null)}
        onUpdated={handleBookUpdated}
      />

      <BookDeleteModal
        book={deletingBook}
        isOpen={Boolean(deletingBook)}
        onClose={() => setDeletingBook(null)}
        onDeleted={handleBookDeleted}
      />
    </div>
  )
}
