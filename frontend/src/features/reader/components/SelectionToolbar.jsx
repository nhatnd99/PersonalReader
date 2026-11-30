import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { Languages, StickyNote, Bookmark, Trash2 } from 'lucide-react'

const COLORS = [
  { id: 'yellow', hex: '#facc15', label: 'Yellow' },
  { id: 'green', hex: '#4ade80', label: 'Green' },
  { id: 'blue', hex: '#60a5fa', label: 'Blue' },
  { id: 'pink', hex: '#f472b6', label: 'Pink' },
  { id: 'purple', hex: '#c084fc', label: 'Purple' },
]

function getViewportMetrics() {
  if (typeof window === 'undefined') {
    return { width: 1024, height: 768, offsetTop: 0, offsetLeft: 0, isMobile: false }
  }
  const vv = window.visualViewport
  const width = vv ? vv.width : window.innerWidth
  const height = vv ? vv.height : window.innerHeight
  const offsetTop = vv ? vv.offsetTop : 0
  const offsetLeft = vv ? vv.offsetLeft : 0
  const isMobile =
    width < 768 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)

  return { width, height, offsetTop, offsetLeft, isMobile }
}

export default function SelectionToolbar({
  selection, // { selectedText, rect, firstRect, lastRect, anchorData, context }
  activeHighlight, // { id, color, rect, selectedText, anchorData } when clicking existing highlight
  onHighlight,
  onChangeHighlightColor,
  onDeleteHighlight,
  onLookUp,
  onAddNote,
  onBookmark,
}) {
  const { t } = useTranslation('reader')
  const [viewport, setViewport] = useState(getViewportMetrics)

  const targetRect = activeHighlight?.rect || selection?.rect
  const firstRect = activeHighlight?.rect || selection?.firstRect || targetRect
  const lastRect = activeHighlight?.rect || selection?.lastRect || targetRect

  useEffect(() => {
    if (!targetRect || typeof window === 'undefined') return
    const update = () => setViewport(getViewportMetrics())
    update()

    window.addEventListener('resize', update)
    const vv = window.visualViewport
    if (vv) {
      vv.addEventListener('resize', update)
      vv.addEventListener('scroll', update)
    }
    return () => {
      window.removeEventListener('resize', update)
      if (vv) {
        vv.removeEventListener('resize', update)
        vv.removeEventListener('scroll', update)
      }
    }
  }, [targetRect])

  if (!targetRect || typeof document === 'undefined') return null

  const { width: vw, height: vh, offsetTop, isMobile } = viewport

  // Mobile/Tablet (coarse pointer): dock cleanly at bottom of visualViewport
  // so it never overlaps native iOS Copy/LookUp menu, selection handles, or text.
  // Desktop: float cleanly above firstRect or below lastRect for multi-line safety.
  let toolbarStyle = {}
  if (isMobile) {
    const bottomOffset = Math.max(
      12,
      window.innerHeight - (offsetTop + vh) + 12
    )
    toolbarStyle = {
      bottom: `calc(${bottomOffset}px + env(safe-area-inset-bottom, 0px))`,
    }
  } else {
    const topAbove = firstRect.top - 54
    const top =
      topAbove > 12
        ? topAbove
        : Math.min(vh - 64, lastRect.bottom + 10)
    const left = Math.min(Math.max(8, firstRect.left), Math.max(8, vw - 400))
    toolbarStyle = { top: `${top}px`, left: `${left}px` }
  }

  const preserveSelectionHandlers = {
    onMouseDown: (e) => {
      e.preventDefault()
      e.stopPropagation()
    },
    onPointerDown: (e) => {
      e.stopPropagation()
    },
    onTouchStart: (e) => {
      e.stopPropagation()
    },
  }

  const toolbarClass = `rf-selection-toolbar${isMobile ? ' rf-selection-toolbar--mobile' : ''}`

  const content = activeHighlight ? (
    <div
      className={toolbarClass}
      style={toolbarStyle}
      role="toolbar"
      aria-label="Highlight actions"
      {...preserveSelectionHandlers}
    >
      <div className="rf-toolbar-colors">
        {COLORS.map((c) => (
          <button
            key={c.id}
            type="button"
            className="rf-hl-dot"
            style={{
              backgroundColor: c.hex,
              outline: activeHighlight.color === c.id ? '2px solid var(--rf-primary, #2563eb)' : 'none',
              outlineOffset: '1px',
            }}
            title={t('selection.changeColor', { color: c.label })}
            aria-label={t('selection.changeColor', { color: c.label })}
            onClick={() => onChangeHighlightColor(activeHighlight.id, c.id)}
          />
        ))}
      </div>
      <div className="rf-toolbar-divider" aria-hidden="true" />
      <div className="rf-toolbar-actions">
        <button
          type="button"
          className="rf-toolbar-action"
          onClick={() => onAddNote(activeHighlight)}
        >
          <StickyNote size={14} strokeWidth={2} />
          <span>{t('selection.note')}</span>
        </button>
        <button
          type="button"
          className="rf-toolbar-action rf-toolbar-action--danger"
          onClick={() => onDeleteHighlight(activeHighlight.id)}
        >
          <Trash2 size={14} strokeWidth={2} />
          <span>{t('selection.remove')}</span>
        </button>
      </div>
    </div>
  ) : (
    <div
      className={toolbarClass}
      style={toolbarStyle}
      role="toolbar"
      aria-label="Text selection actions"
      {...preserveSelectionHandlers}
    >
      <div className="rf-toolbar-colors">
        {COLORS.map((c) => (
          <button
            key={c.id}
            type="button"
            className="rf-hl-dot"
            style={{ backgroundColor: c.hex }}
            title={t('selection.highlight', { color: c.label })}
            aria-label={t('selection.highlight', { color: c.label })}
            onClick={() => onHighlight(c.id)}
          />
        ))}
      </div>
      <div className="rf-toolbar-divider" aria-hidden="true" />
      <div className="rf-toolbar-actions">
        <button type="button" className="rf-toolbar-action" onClick={onLookUp}>
          <Languages size={14} strokeWidth={2} />
          <span>{t('selection.lookUp')}</span>
        </button>
        <button type="button" className="rf-toolbar-action" onClick={() => onAddNote(selection)}>
          <StickyNote size={14} strokeWidth={2} />
          <span>{t('selection.note')}</span>
        </button>
        <button type="button" className="rf-toolbar-action" onClick={onBookmark}>
          <Bookmark size={14} strokeWidth={2} />
          <span>{t('selection.bookmark')}</span>
        </button>
      </div>
    </div>
  )

  return createPortal(content, document.body)
}
