import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import enCommon from '../locales/en/common.json'
import enLibrary from '../locales/en/library.json'
import enReader from '../locales/en/reader.json'
import enSettings from '../locales/en/settings.json'
import viCommon from '../locales/vi/common.json'
import viLibrary from '../locales/vi/library.json'
import viReader from '../locales/vi/reader.json'
import viSettings from '../locales/vi/settings.json'

export const UI_LANGUAGE_KEY = 'rf_ui_language'
export const VOCAB_TARGET_LANGUAGE_KEY = 'rf_vocab_target_language'

export function getSavedUiLanguage() {
  try {
    const saved = localStorage.getItem(UI_LANGUAGE_KEY)
    if (saved === 'en' || saved === 'vi') return saved
  } catch (_) {}
  return 'en'
}

export function setUiLanguage(lang) {
  if (lang !== 'en' && lang !== 'vi') return
  try {
    localStorage.setItem(UI_LANGUAGE_KEY, lang)
  } catch (_) {}
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang
  }
  return i18n.changeLanguage(lang)
}

i18n.use(initReactI18next).init({
  resources: {
    en: {
      common: enCommon,
      library: enLibrary,
      reader: enReader,
      settings: enSettings,
    },
    vi: {
      common: viCommon,
      library: viLibrary,
      reader: viReader,
      settings: viSettings,
    },
  },
  lng: getSavedUiLanguage(),
  fallbackLng: 'en',
  ns: ['common', 'library', 'reader', 'settings'],
  defaultNS: 'common',
  interpolation: {
    escapeValue: false,
  },
})

export default i18n
