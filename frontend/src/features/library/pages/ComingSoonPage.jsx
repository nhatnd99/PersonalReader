import React from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Clock } from 'lucide-react'
import Button from '../../../components/ui/Button.jsx'

export default function ComingSoonPage({ title, description }) {
  const { t } = useTranslation(['library', 'common'])

  return (
    <div style={{ maxWidth: '640px', margin: '1rem auto' }}>
      <div className="rf-empty-state">
        <div className="rf-empty-icon">
          <Clock size={24} strokeWidth={1.9} />
        </div>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--rf-text)', margin: '0 0 0.5rem 0' }}>
          {title || t('library:history.title')}
        </h2>
        <p style={{ color: 'var(--rf-text-secondary)', fontSize: '0.9rem', margin: '0 auto 1.5rem', maxWidth: '420px' }}>
          {description || t('library:history.emptyDesc')}
        </p>
        <Link to="/" style={{ textDecoration: 'none' }}>
          <Button variant="primary">{t('common:actions.backToLibrary')}</Button>
        </Link>
      </div>
    </div>
  )
}
