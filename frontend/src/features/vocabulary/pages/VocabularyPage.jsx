import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Search, Volume2, BookOpen, Pencil, Trash2, BookMarked, AlertCircle } from 'lucide-react'
import { VocabularyService } from '../services/vocabularyService.js'
import { BooksService } from '../../library/services/books.service.js'
import { formatDate } from '../../library/utils/formatters.js'
import Button from '../../../components/ui/Button.jsx'
import Modal from '../../../components/ui/Modal.jsx'
import { FormField, Input, Select, Textarea } from '../../../components/ui/FormField.jsx'

export default function VocabularyPage() {
  const { t } = useTranslation(['library', 'common'])
  const navigate = useNavigate()
  const [entries, setEntries] = useState([])
  const [books, setBooks] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 })
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [bookId, setBookId] = useState('')
  const [sort, setSort] = useState('newest')
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [editingEntry, setEditingEntry] = useState(null)
  const [editMeaning, setEditMeaning] = useState('')
  const [editNote, setEditNote] = useState('')

  useEffect(() => {
    const tmr = setTimeout(() => {
      setDebouncedSearch(search)
      setPagination((prev) => ({ ...prev, page: 1 }))
    }, 300)
    return () => clearTimeout(tmr)
  }, [search])

  useEffect(() => {
    BooksService.listBooks({ limit: 100 })
      .then((res) => setBooks(res.books || []))
      .catch(() => {})
  }, [])

  const fetchVocabulary = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage('')
    try {
      const data = await VocabularyService.list({
        page: pagination.page,
        limit: pagination.limit,
        search: debouncedSearch || undefined,
        bookId: bookId || undefined,
        sort,
      })
      setEntries(data.entries || [])
      setPagination(data.pagination)
    } catch (err) {
      setErrorMessage(err.response?.data?.error || 'Failed to load vocabulary collection.')
    } finally {
      setIsLoading(false)
    }
  }, [pagination.page, pagination.limit, debouncedSearch, bookId, sort])

  useEffect(() => {
    fetchVocabulary()
  }, [fetchVocabulary])

  const handleOpenInBook = (entry) => {
    if (!entry.bookId) return
    const seq = entry.anchorData?.contentSequence || 1
    const block = entry.anchorData?.startBlockId || ''
    navigate(`/reader/${entry.bookId}?seq=${seq}&block=${encodeURIComponent(block)}`)
  }

  const handleSaveEdit = async (e) => {
    e.preventDefault()
    if (!editingEntry) return
    const updated = await VocabularyService.update(editingEntry.id, {
      meaning: editMeaning.trim(),
      personalNote: editNote.trim() || null,
    })
    setEntries((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
    setEditingEntry(null)
  }

  const handleDelete = async (entry) => {
    if (!window.confirm(t('library:vocabulary.confirmRemove', { word: entry.word }))) return
    await VocabularyService.remove(entry.id)
    setEntries((prev) => prev.filter((item) => item.id !== entry.id))
  }

  const handleSpeak = (word) => {
    if (!word || typeof window === 'undefined' || !window.speechSynthesis) return
    const utter = new SpeechSynthesisUtterance(word)
    utter.lang = 'en-US'
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utter)
  }

  return (
    <div>
      <div className="rf-page-intro">
        <h2 className="rf-page-heading">{t('library:vocabulary.title')}</h2>
        <p className="rf-page-subheading">{t('library:vocabulary.subtitle')}</p>
      </div>

      {/* Filters */}
      <div className="rf-toolbar">
        <div className="rf-search-box">
          <Search size={16} strokeWidth={2} className="rf-search-icon" aria-hidden="true" />
          <input
            type="text"
            className="rf-search-input"
            placeholder={t('library:vocabulary.searchPlaceholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label={t('library:vocabulary.searchPlaceholder')}
          />
        </div>

        <div className="rf-toolbar-controls">
          <Select
            value={bookId}
            onChange={(e) => {
              setBookId(e.target.value)
              setPagination((prev) => ({ ...prev, page: 1 }))
            }}
            aria-label={t('library:vocabulary.allBooks')}
            style={{ width: 'auto', maxWidth: '210px' }}
          >
            <option value="">{t('library:vocabulary.allBooks')}</option>
            {books.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title}
              </option>
            ))}
          </Select>

          <Select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort vocabulary"
            style={{ width: 'auto', minWidth: '140px' }}
          >
            <option value="newest">{t('library:vocabulary.sortNewest')}</option>
            <option value="alphabetical">{t('library:vocabulary.sortAlphabetical')}</option>
          </Select>
        </div>
      </div>

      {errorMessage && (
        <div
          className="rf-card"
          style={{
            padding: '0.9rem 1.1rem',
            backgroundColor: 'var(--rf-error-soft)',
            borderColor: 'var(--rf-error)',
            color: 'var(--rf-error-text)',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
          role="alert"
        >
          <AlertCircle size={17} />
          <span>{errorMessage}</span>
        </div>
      )}

      {isLoading ? (
        <div className="rf-empty-state" style={{ borderStyle: 'solid' }}>
          <p style={{ color: 'var(--rf-text-secondary)', margin: 0 }}>{t('common:status.loading')}</p>
        </div>
      ) : entries.length === 0 ? (
        <div className="rf-empty-state">
          <div className="rf-empty-icon">
            <BookMarked size={24} strokeWidth={1.9} />
          </div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--rf-text)', margin: '0 0 0.45rem 0' }}>
            {t('library:vocabulary.emptyTitle')}
          </h3>
          <p style={{ color: 'var(--rf-text-secondary)', fontSize: '0.88rem', margin: '0 auto 1.25rem', maxWidth: '420px' }}>
            {t('library:vocabulary.emptyDesc')}
          </p>
          <Button variant="primary" onClick={() => navigate('/')}>
            {t('common:actions.backToLibrary')}
          </Button>
        </div>
      ) : (
        <div className="rf-vocab-grid">
          {entries.map((entry) => (
            <div key={entry.id} className="rf-vocab-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: '1.08rem', color: 'var(--rf-text)' }}>{entry.word}</strong>
                    {entry.partOfSpeech && (
                      <span className="rf-badge rf-badge--neutral">{entry.partOfSpeech}</span>
                    )}
                    {entry.pronunciation && (
                      <span style={{ fontSize: '0.82rem', color: 'var(--rf-text-secondary)' }}>
                        {entry.pronunciation}
                      </span>
                    )}
                    <button
                      type="button"
                      className="rf-icon-btn"
                      style={{ minWidth: '28px', minHeight: '28px' }}
                      onClick={() => handleSpeak(entry.word)}
                      title={t('library:vocabulary.pronounce')}
                      aria-label={t('library:vocabulary.pronounce')}
                    >
                      <Volume2 size={14} />
                    </button>
                  </div>
                  <div style={{ fontSize: '0.96rem', fontWeight: 600, color: 'var(--rf-primary)', marginTop: '0.25rem' }}>
                    {entry.meaning}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.35rem', flexShrink: 0 }}>
                  <button
                    type="button"
                    className="rf-icon-btn"
                    onClick={() => handleOpenInBook(entry)}
                    title={t('library:vocabulary.openInBook')}
                    aria-label={t('library:vocabulary.openInBook')}
                  >
                    <BookOpen size={15} />
                  </button>
                  <button
                    type="button"
                    className="rf-icon-btn"
                    onClick={() => {
                      setEditingEntry(entry)
                      setEditMeaning(entry.meaning || '')
                      setEditNote(entry.personalNote || '')
                    }}
                    title={t('common:actions.edit')}
                    aria-label={t('common:actions.edit')}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="rf-icon-btn danger"
                    onClick={() => handleDelete(entry)}
                    title={t('common:actions.delete')}
                    aria-label={t('common:actions.delete')}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              {entry.contextualMeaning && (
                <div style={{ fontSize: '0.85rem', color: 'var(--rf-text)', lineHeight: 1.45 }}>
                  <strong>{t('library:vocabulary.contextualMeaning')}:</strong> {entry.contextualMeaning}
                </div>
              )}

              {entry.exampleSentence && (
                <div
                  style={{
                    padding: '0.5rem 0.7rem',
                    borderRadius: 'var(--rf-radius-sm)',
                    backgroundColor: 'var(--rf-surface-2)',
                    borderLeft: '3px solid var(--rf-primary)',
                    fontSize: '0.82rem',
                    fontStyle: 'italic',
                    color: 'var(--rf-text)',
                  }}
                >
                  “{entry.exampleSentence}”
                </div>
              )}

              {entry.personalNote && (
                <div style={{ fontSize: '0.8rem', color: 'var(--rf-text-secondary)' }}>
                  <strong>{t('library:vocabulary.personalNote')}:</strong> {entry.personalNote}
                </div>
              )}

              <div
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--rf-text-muted)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginTop: 'auto',
                  paddingTop: '0.35rem',
                }}
              >
                <span>
                  {entry.bookTitle}
                  {entry.chapterTitle ? ` • ${entry.chapterTitle}` : ''}
                </span>
                <span>{formatDate(entry.createdAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Vocabulary Modal */}
      <Modal
        isOpen={Boolean(editingEntry)}
        onClose={() => setEditingEntry(null)}
        title={t('library:vocabulary.editTitle')}
        description={editingEntry?.word}
        maxWidth="460px"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditingEntry(null)}>
              {t('common:actions.cancel')}
            </Button>
            <Button type="submit" form="rf-vocab-edit-form" variant="primary">
              {t('common:actions.save')}
            </Button>
          </>
        }
      >
        <form id="rf-vocab-edit-form" onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <FormField label={t('library:vocabulary.meaningLabel')} htmlFor="rf-vocab-meaning">
            <Input
              id="rf-vocab-meaning"
              type="text"
              value={editMeaning}
              onChange={(e) => setEditMeaning(e.target.value)}
              required
            />
          </FormField>
          <FormField label={t('library:vocabulary.noteLabel')} htmlFor="rf-vocab-note">
            <Textarea
              id="rf-vocab-note"
              rows={3}
              value={editNote}
              onChange={(e) => setEditNote(e.target.value)}
            />
          </FormField>
        </form>
      </Modal>
    </div>
  )
}
