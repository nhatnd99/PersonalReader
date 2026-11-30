import React from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FileQuestion } from 'lucide-react'
import Button from '../components/ui/Button.jsx'

export default function NotFoundPage() {
  const { t } = useTranslation('common')

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        textAlign: 'center',
        backgroundColor: 'var(--rf-bg)',
        color: 'var(--rf-text)',
      }}
    >
      <div className="rf-empty-icon" style={{ marginBottom: '1rem' }}>
        <FileQuestion size={26} strokeWidth={1.9} />
      </div>
      <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--rf-primary)', margin: '0 0 0.4rem' }}>
        404
      </h1>
      <h2 style={{ fontSize: '1.2rem', fontWeight: 700, margin: '0 0 0.5rem' }}>{t('notFound.title')}</h2>
      <p style={{ color: 'var(--rf-text-secondary)', marginBottom: '1.5rem', maxWidth: '380px', fontSize: '0.9rem' }}>
        {t('notFound.description')}
      </p>
      <Link to="/" style={{ textDecoration: 'none' }}>
        <Button variant="primary">{t('actions.backToLibrary')}</Button>
      </Link>
    </div>
  )
}
