import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'

const APP_THEME_KEY = 'rf_app_theme' // 'light' | 'dark' | 'system'

const ThemeContext = createContext({
  themePreference: 'system',
  resolvedTheme: 'light',
  setThemePreference: () => {},
})

function resolveSystemTheme() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function getInitialThemePreference() {
  try {
    const saved = localStorage.getItem(APP_THEME_KEY)
    if (saved === 'light' || saved === 'dark' || saved === 'system') return saved
  } catch (_) {}
  return 'system'
}

export function ThemeProvider({ children }) {
  const [themePreference, setThemePreferenceState] = useState(getInitialThemePreference)
  const [systemTheme, setSystemTheme] = useState(resolveSystemTheme)

  const resolvedTheme = themePreference === 'system' ? systemTheme : themePreference

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (e) => setSystemTheme(e.matches ? 'dark' : 'light')
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', resolvedTheme)
    }
  }, [resolvedTheme])

  const setThemePreference = useCallback((next) => {
    if (next !== 'light' && next !== 'dark' && next !== 'system') return
    setThemePreferenceState(next)
    try {
      localStorage.setItem(APP_THEME_KEY, next)
    } catch (_) {}
  }, [])

  return (
    <ThemeContext.Provider value={{ themePreference, resolvedTheme, setThemePreference }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
