import React from 'react'
import { useTranslation } from 'react-i18next'
import { X } from 'lucide-react'

export default function ReadingSettings({ isOpen, onClose, preferences, onChange }) {
  const { t } = useTranslation('reader')
  if (!isOpen) return null

  return (
    <>
      <div style={{ position: 'fixed', inset: 0, zIndex: 65 }} onClick={onClose} />
      <div className="rf-settings-panel" role="dialog" aria-label={t('settings.title')}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
          <strong style={{ fontSize: '0.95rem' }}>{t('settings.title')}</strong>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--r-muted)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '4px',
            }}
          >
            <X size={18} strokeWidth={2} />
          </button>
        </div>

        {/* Theme */}
        <div style={{ marginBottom: '0.9rem' }}>
          <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--r-muted)', marginBottom: '0.4rem', textTransform: 'uppercase' }}>
            {t('settings.theme')}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.45rem' }}>
            {[
              { id: 'light', label: t('settings.themeLight'), bg: '#ffffff', color: '#1e293b' },
              { id: 'sepia', label: t('settings.themeSepia'), bg: '#f4ecd8', color: '#3d2e1e' },
              { id: 'dark', label: t('settings.themeDark'), bg: '#0f172a', color: '#e2e8f0' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onChange({ theme: item.id })}
                style={{
                  padding: '0.45rem',
                  borderRadius: '8px',
                  backgroundColor: item.bg,
                  color: item.color,
                  border: preferences.theme === item.id ? '2px solid var(--r-accent)' : '1px solid var(--r-border)',
                  fontWeight: 600,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Font Family */}
        <div style={{ marginBottom: '0.9rem' }}>
          <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--r-muted)', marginBottom: '0.4rem', textTransform: 'uppercase' }}>
            {t('settings.fontFamily')}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.45rem' }}>
            {[
              { id: 'serif', label: t('settings.fontSerif') },
              { id: 'sans', label: t('settings.fontSans') },
              { id: 'mono', label: t('settings.fontMono') },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => onChange({ fontFamily: f.id })}
                className={`rf-reader-btn ${preferences.fontFamily === f.id ? 'active' : ''}`}
                style={{ justifyContent: 'center' }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Font Size */}
        <div style={{ marginBottom: '0.85rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.3rem' }}>
            <span style={{ color: 'var(--r-muted)', fontWeight: 600 }}>{t('settings.fontSize')}</span>
            <span>{preferences.fontSize}px</span>
          </div>
          <input
            type="range"
            min="14"
            max="28"
            step="1"
            value={preferences.fontSize}
            onChange={(e) => onChange({ fontSize: Number(e.target.value) })}
            style={{ width: '100%', accentColor: 'var(--r-accent)' }}
          />
        </div>

        {/* Line Height */}
        <div style={{ marginBottom: '0.85rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.3rem' }}>
            <span style={{ color: 'var(--r-muted)', fontWeight: 600 }}>{t('settings.lineHeight')}</span>
            <span>{preferences.lineHeight}</span>
          </div>
          <input
            type="range"
            min="1.3"
            max="2.2"
            step="0.05"
            value={preferences.lineHeight}
            onChange={(e) => onChange({ lineHeight: Number(e.target.value) })}
            style={{ width: '100%', accentColor: 'var(--r-accent)' }}
          />
        </div>

        {/* Paragraph Spacing */}
        <div style={{ marginBottom: '0.85rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.3rem' }}>
            <span style={{ color: 'var(--r-muted)', fontWeight: 600 }}>{t('settings.paragraphSpacing')}</span>
            <span>{preferences.paragraphSpacing || 1}em</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="2.0"
            step="0.1"
            value={preferences.paragraphSpacing || 1}
            onChange={(e) => onChange({ paragraphSpacing: Number(e.target.value) })}
            style={{ width: '100%', accentColor: 'var(--r-accent)' }}
          />
        </div>

        {/* Content Width */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.3rem' }}>
            <span style={{ color: 'var(--r-muted)', fontWeight: 600 }}>{t('settings.contentWidth')}</span>
            <span>{preferences.contentWidth}px</span>
          </div>
          <input
            type="range"
            min="520"
            max="960"
            step="20"
            value={preferences.contentWidth}
            onChange={(e) => onChange({ contentWidth: Number(e.target.value) })}
            style={{ width: '100%', accentColor: 'var(--r-accent)' }}
          />
        </div>
      </div>
    </>
  )
}
