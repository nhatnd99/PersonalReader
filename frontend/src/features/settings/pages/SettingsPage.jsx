import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Sun,
  Moon,
  Monitor,
  Languages,
  BookOpen,
  RefreshCw,
  User,
  LogOut,
  Check,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { useAuth } from '../../auth/hooks/useAuth.js'
import { useTheme } from '../../theme/ThemeContext.jsx'
import { useReaderSettings } from '../../reader/hooks/useReaderSettings.js'
import { setUiLanguage, VOCAB_TARGET_LANGUAGE_KEY } from '../../../i18n/index.js'
import { formatBuildLabel } from '../../../utils/appVersion.js'
import Button from '../../../components/ui/Button.jsx'
import { FormField, Select } from '../../../components/ui/FormField.jsx'

export default function SettingsPage() {
  const { t, i18n } = useTranslation(['settings', 'common'])
  const { user, logout } = useAuth()
  const { themePreference, setThemePreference } = useTheme()
  const { preferences, updatePreference } = useReaderSettings()
  const [vocabTarget] = useState(() => {
    try {
      return localStorage.getItem(VOCAB_TARGET_LANGUAGE_KEY) || 'vi'
    } catch (_) {
      return 'vi'
    }
  })

  const currentLang = i18n.language?.startsWith('vi') ? 'vi' : 'en'
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true

  const appThemeOptions = [
    { id: 'light', label: t('settings:appearance.light'), icon: Sun },
    { id: 'dark', label: t('settings:appearance.dark'), icon: Moon },
    { id: 'system', label: t('settings:appearance.system'), icon: Monitor },
  ]

  const readerThemeOptions = [
    { id: 'light', label: t('settings:appearance.light'), bg: '#ffffff', text: '#0f172a' },
    { id: 'sepia', label: t('settings:appearance.sepia'), bg: '#f4ecd8', text: '#3d2e1e' },
    { id: 'dark', label: t('settings:appearance.dark'), bg: '#0f172a', text: '#e2e8f0' },
  ]

  return (
    <div className="rf-settings-page">
      <div className="rf-page-intro">
        <h2 className="rf-page-heading">{t('settings:title')}</h2>
        <p className="rf-page-subheading">{t('settings:subtitle')}</p>
      </div>

      {/* 1. Appearance */}
      <section className="rf-card rf-settings-section" aria-labelledby="settings-appearance">
        <div className="rf-settings-section-head">
          <div className="rf-settings-icon-box">
            <Sun size={18} strokeWidth={1.9} />
          </div>
          <div>
            <h3 id="settings-appearance" className="rf-settings-section-title">
              {t('settings:appearance.title')}
            </h3>
            <p className="rf-settings-section-desc">{t('settings:appearance.description')}</p>
          </div>
        </div>

        <div className="rf-settings-group">
          <div className="rf-settings-label">{t('settings:appearance.appTheme')}</div>
          <div className="rf-segmented-grid">
            {appThemeOptions.map((opt) => {
              const Icon = opt.icon
              const active = themePreference === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setThemePreference(opt.id)}
                  className={`rf-segmented-btn ${active ? 'active' : ''}`}
                  aria-pressed={active}
                >
                  <Icon size={16} strokeWidth={2} />
                  <span>{opt.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="rf-settings-group">
          <div className="rf-settings-label">{t('settings:appearance.readerTheme')}</div>
          <p className="rf-field-helper" style={{ marginBottom: '0.5rem' }}>
            {t('settings:appearance.readerThemeDesc')}
          </p>
          <div className="rf-segmented-grid">
            {readerThemeOptions.map((opt) => {
              const active = (preferences.theme || 'light') === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updatePreference({ theme: opt.id })}
                  className={`rf-segmented-btn ${active ? 'active' : ''}`}
                  aria-pressed={active}
                >
                  <span
                    className="rf-theme-swatch"
                    style={{ backgroundColor: opt.bg, borderColor: active ? 'var(--rf-primary)' : 'var(--rf-border)' }}
                  />
                  <span>{opt.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* 2. Language */}
      <section className="rf-card rf-settings-section" aria-labelledby="settings-language">
        <div className="rf-settings-section-head">
          <div className="rf-settings-icon-box">
            <Languages size={18} strokeWidth={1.9} />
          </div>
          <div>
            <h3 id="settings-language" className="rf-settings-section-title">
              {t('settings:language.title')}
            </h3>
            <p className="rf-settings-section-desc">{t('settings:language.description')}</p>
          </div>
        </div>

        <div className="rf-settings-grid-2">
          <FormField label={t('settings:language.uiLanguage')} htmlFor="rf-ui-language">
            <Select
              id="rf-ui-language"
              value={currentLang}
              onChange={(e) => setUiLanguage(e.target.value)}
            >
              <option value="en">{t('settings:language.english')}</option>
              <option value="vi">{t('settings:language.vietnamese')}</option>
            </Select>
          </FormField>

          <FormField
            label={t('settings:language.vocabTarget')}
            htmlFor="rf-vocab-target"
            helperText={t('settings:language.vocabTargetDesc')}
          >
            <Select id="rf-vocab-target" value={vocabTarget} disabled>
              <option value="vi">{t('settings:language.targetVietnamese')}</option>
            </Select>
          </FormField>
        </div>
      </section>

      {/* 3. Reading Preferences */}
      <section className="rf-card rf-settings-section" aria-labelledby="settings-reading">
        <div className="rf-settings-section-head">
          <div className="rf-settings-icon-box">
            <BookOpen size={18} strokeWidth={1.9} />
          </div>
          <div>
            <h3 id="settings-reading" className="rf-settings-section-title">
              {t('settings:reading.title')}
            </h3>
            <p className="rf-settings-section-desc">{t('settings:reading.description')}</p>
          </div>
        </div>

        <div className="rf-settings-grid-2">
          <FormField
            label={`${t('settings:reading.fontSize')}: ${preferences.fontSize || 18}px`}
            htmlFor="rf-pref-fontsize"
          >
            <input
              id="rf-pref-fontsize"
              type="range"
              min="14"
              max="28"
              step="1"
              value={preferences.fontSize || 18}
              onChange={(e) => updatePreference({ fontSize: Number(e.target.value) })}
              className="rf-range"
            />
          </FormField>

          <FormField label={t('settings:reading.fontFamily')} htmlFor="rf-pref-fontfamily">
            <Select
              id="rf-pref-fontfamily"
              value={preferences.fontFamily || 'serif'}
              onChange={(e) => updatePreference({ fontFamily: e.target.value })}
            >
              <option value="serif">Serif (Georgia)</option>
              <option value="sans">Sans-serif</option>
              <option value="mono">Monospace</option>
            </Select>
          </FormField>

          <FormField
            label={`${t('settings:reading.lineHeight')}: ${preferences.lineHeight || 1.75}`}
            htmlFor="rf-pref-lineheight"
          >
            <input
              id="rf-pref-lineheight"
              type="range"
              min="1.35"
              max="2.2"
              step="0.05"
              value={preferences.lineHeight || 1.75}
              onChange={(e) => updatePreference({ lineHeight: Number(e.target.value) })}
              className="rf-range"
            />
          </FormField>

          <FormField
            label={`${t('settings:reading.contentWidth')}: ${preferences.contentWidth || 720}px`}
            htmlFor="rf-pref-width"
          >
            <input
              id="rf-pref-width"
              type="range"
              min="540"
              max="960"
              step="20"
              value={preferences.contentWidth || 720}
              onChange={(e) => updatePreference({ contentWidth: Number(e.target.value) })}
              className="rf-range"
            />
          </FormField>
        </div>
      </section>

      {/* 4. Synchronization */}
      <section className="rf-card rf-settings-section" aria-labelledby="settings-sync">
        <div className="rf-settings-section-head">
          <div className="rf-settings-icon-box">
            <RefreshCw size={18} strokeWidth={1.9} />
          </div>
          <div>
            <h3 id="settings-sync" className="rf-settings-section-title">
              {t('settings:sync.title')}
            </h3>
            <p className="rf-settings-section-desc">{t('settings:sync.description')}</p>
          </div>
        </div>

        <div className="rf-settings-kv-row">
          <span className="rf-settings-kv-key">{t('settings:sync.status')}</span>
          <span className={`rf-badge ${isOnline ? 'rf-badge--success' : 'rf-badge--warning'}`}>
            {isOnline ? <Wifi size={13} /> : <WifiOff size={13} />}
            {isOnline ? t('settings:sync.online') : t('settings:sync.offline')}
          </span>
        </div>
      </section>

      {/* 5. Account & App Info */}
      {user && (
        <section className="rf-card rf-settings-section" aria-labelledby="settings-account">
          <div className="rf-settings-section-head">
            <div className="rf-settings-icon-box">
              <User size={18} strokeWidth={1.9} />
            </div>
            <div>
              <h3 id="settings-account" className="rf-settings-section-title">
                {t('settings:account.title')}
              </h3>
            </div>
          </div>

          <div className="rf-settings-kv-list">
            <div className="rf-settings-kv-row">
              <span className="rf-settings-kv-key">{t('settings:account.name')}</span>
              <span className="rf-settings-kv-val">{user.displayName}</span>
            </div>
            <div className="rf-settings-kv-row">
              <span className="rf-settings-kv-key">{t('settings:account.email')}</span>
              <span className="rf-settings-kv-val">{user.email}</span>
            </div>
            <div className="rf-settings-kv-row">
              <span className="rf-settings-kv-key">{t('settings:account.status')}</span>
              <span className="rf-badge rf-badge--success">
                <Check size={12} />
                {user.isActive ? t('common:status.active') : t('common:status.inactive')}
              </span>
            </div>
            <div className="rf-settings-kv-row">
              <span className="rf-settings-kv-key">{t('settings:account.version')}</span>
              <code className="rf-version-code">{formatBuildLabel()}</code>
            </div>
          </div>

          <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
            <Button variant="outline" onClick={logout}>
              <LogOut size={16} strokeWidth={2} />
              {t('settings:account.signOut')}
            </Button>
          </div>
        </section>
      )}
    </div>
  )
}
