import React, { useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  BookOpen,
  Library,
  Clock,
  BookMarked,
  Settings,
  Menu,
  X,
  ChevronDown,
  Sun,
  Moon,
  Monitor,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react'
import { useAuth } from '../../features/auth/hooks/useAuth.js'
import { useTheme } from '../../features/theme/ThemeContext.jsx'
import '../../features/library/styles/library.css'

export default function AppLayout({ children }) {
  const { t } = useTranslation('common')
  const { user, logout } = useAuth()
  const { themePreference, setThemePreference } = useTheme()
  const location = useLocation()
  const navigate = useNavigate()

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('rf_sidebar_collapsed') === '1'
    } catch (_) {
      return false
    }
  })

  const navItems = [
    { to: '/', label: t('nav.library'), icon: Library, end: true },
    { to: '/history', label: t('nav.history'), icon: Clock },
    { to: '/vocabulary', label: t('nav.vocabulary'), icon: BookMarked },
    { to: '/settings', label: t('nav.settings'), icon: Settings },
  ]

  const pageTitles = {
    '/': t('nav.library'),
    '/history': t('nav.history'),
    '/vocabulary': t('nav.vocabulary'),
    '/settings': t('nav.settings'),
  }

  const pageTitle = pageTitles[location.pathname] || t('appName')
  const initials = (user?.displayName || user?.email || 'U')[0].toUpperCase()

  const toggleCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev
      try {
        localStorage.setItem('rf_sidebar_collapsed', next ? '1' : '0')
      } catch (_) {}
      return next
    })
  }

  const cycleTheme = () => {
    const order = ['light', 'dark', 'system']
    const next = order[(order.indexOf(themePreference) + 1) % order.length]
    setThemePreference(next)
  }

  const ThemeIcon = themePreference === 'dark' ? Moon : themePreference === 'light' ? Sun : Monitor

  return (
    <div className={`rf-shell ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {/* Mobile / Tablet Drawer Backdrop */}
      {drawerOpen && (
        <div
          className="rf-drawer-backdrop"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`rf-sidebar ${drawerOpen ? 'open' : ''} ${sidebarCollapsed ? 'collapsed' : ''}`}
        aria-label="Main navigation"
      >
        <div className="rf-sidebar-brand">
          <div className="rf-brand-mark" aria-hidden="true">
            <BookOpen size={20} strokeWidth={2.2} />
          </div>
          {!sidebarCollapsed && (
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="rf-brand-title">{t('appName')}</div>
              <div className="rf-brand-subtitle">{t('appSubtitle')}</div>
            </div>
          )}
          <button
            type="button"
            className="rf-drawer-close"
            onClick={() => setDrawerOpen(false)}
            aria-label={t('nav.closeMenu')}
          >
            <X size={18} strokeWidth={2} />
          </button>
          <button
            type="button"
            className="rf-collapse-btn"
            onClick={toggleCollapse}
            aria-label="Toggle sidebar"
            title="Toggle sidebar"
          >
            {sidebarCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>
        </div>

        <nav className="rf-nav">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setDrawerOpen(false)}
                title={sidebarCollapsed ? item.label : undefined}
                className={({ isActive }) => `rf-nav-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={19} strokeWidth={1.9} className="rf-nav-icon" aria-hidden="true" />
                {!sidebarCollapsed && <span className="rf-nav-label">{item.label}</span>}
              </NavLink>
            )
          })}
        </nav>

        <div className="rf-sidebar-footer">
          <div className="rf-sidebar-user">
            <div className="rf-avatar">{initials}</div>
            {!sidebarCollapsed && (
              <div style={{ minWidth: 0, flex: 1 }}>
                <div className="rf-sidebar-username">{user?.displayName || 'Reader'}</div>
                <div className="rf-sidebar-email">{user?.email || ''}</div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="rf-content-wrapper">
        <header className="rf-header">
          <div className="rf-header-inner">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
              <button
                type="button"
                className="rf-menu-btn"
                onClick={() => setDrawerOpen(true)}
                aria-label={t('nav.openMenu')}
              >
                <Menu size={19} strokeWidth={2} />
              </button>
              <h1 className="rf-header-title">{pageTitle}</h1>
            </div>

            <div className="rf-user-actions" style={{ position: 'relative' }}>
              <button
                type="button"
                className="rf-icon-action-btn"
                onClick={cycleTheme}
                aria-label={`Theme: ${themePreference}`}
                title={`Theme: ${themePreference}`}
              >
                <ThemeIcon size={18} strokeWidth={1.9} />
              </button>

              <button
                type="button"
                className="rf-user-menu-trigger"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
              >
                <div className="rf-avatar">{initials}</div>
                <span className="rf-user-name">{user?.displayName || 'Reader'}</span>
                <ChevronDown size={14} strokeWidth={2} style={{ color: 'var(--rf-text-secondary)' }} />
              </button>

              {userMenuOpen && (
                <>
                  <div
                    style={{ position: 'fixed', inset: 0, zIndex: 110 }}
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <div className="rf-user-dropdown" role="menu">
                    <div className="rf-dropdown-header">
                      <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--rf-text)' }}>
                        {user?.displayName || 'Reader'}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--rf-text-secondary)', wordBreak: 'break-all' }}>
                        {user?.email}
                      </div>
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      className="rf-dropdown-item"
                      onClick={() => {
                        setUserMenuOpen(false)
                        navigate('/settings')
                      }}
                    >
                      <Settings size={15} strokeWidth={2} />
                      {t('nav.settings')}
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="rf-dropdown-item danger"
                      onClick={() => {
                        setUserMenuOpen(false)
                        logout()
                      }}
                    >
                      <LogOut size={15} strokeWidth={2} />
                      {t('nav.signOut')}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="rf-main">{children}</main>

        {/* Mobile Bottom Navigation */}
        <nav className="rf-bottom-nav" aria-label="Mobile navigation">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `rf-bottom-nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
