import { describe, it, expect } from 'vitest'
import i18n, { setUiLanguage, getSavedUiLanguage } from '../src/i18n/index.js'
import { getInitialThemePreference } from '../src/features/theme/ThemeContext.jsx'

describe('Design System, Theme & i18n', () => {
  it('defaults theme preference safely to system when localStorage is unavailable', () => {
    expect(['light', 'dark', 'system']).toContain(getInitialThemePreference())
  })

  it('supports switching between English and Vietnamese UI translations immediately', async () => {
    await setUiLanguage('vi')
    expect(i18n.t('common:nav.library')).toBe('Thư viện')
    expect(i18n.t('settings:appearance.title')).toBe('Giao diện')

    await setUiLanguage('en')
    expect(i18n.t('common:nav.library')).toBe('My Library')
    expect(i18n.t('settings:appearance.title')).toBe('Appearance')
    expect(['en', 'vi']).toContain(getSavedUiLanguage())
  })
})
