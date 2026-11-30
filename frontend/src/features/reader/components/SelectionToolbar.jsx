import React from 'react'
import { useTranslation } from 'react-i18next'
import { Languages, StickyNote, Bookmark, Trash2 } from 'lucide-react'

const COLORS = [
  { id: 'yellow', hex: '#facc15', label: 'Yellow' },
  { id: 'green', hex: '#4ade80', label: 'Green' },
  { id: 'blue', hex: '#60a5fa', label: 'Blue' },
  { id: 'pink', hex: '#f472b6', label: 'Pink' },
  { id: 'purple', hex: '#c084fc', label: 'Purple' },
]

export default function SelectionToolbar({
  selection, // { selectedText, rect, anchorData, context }
  activeHighlight, // { id, color, rect, selectedText, anchorData } when clicking existing highlight
  onHighlight,
  onChangeHighlightColor,
  onDeleteHighlight,
  onLookUp,
  onAddNote,
  onBookmark,
}) {
  const { t } = useTranslation('reader')
  const targetRect = activeHighlight?.rect || selection?.rect
  if (!targetRect) return null

  const isMobileViewport =
    typeof window !== 'undefined' &&
    (window.innerWidth < 768 || window.matchMedia?.('(pointer: coarse)')?.matches)

  // Desktop: position cleanly above selection (or below if near top of viewport)
  // Mobile/Tablet: dock cleanly at bottom so native OS menu & selection handles are never blocked
  let toolbarStyle = {}
  if (!isMobileViewport && typeof window !== 'undefined') {
    const topAbove = targetRect.top - 52
    const top = topAbove > 12 ? topAbove : Math.min(window.innerHeight - 64, targetRect.bottom + 10)
    const left = Math.min(Math.max(8, targetRect.left), Math.max(8, window.innerWidth - 360))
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

  const toolbarClass = `rf-selection-toolbar${isMobileViewport ? ' rf-selection-toolbar--mobile' : ''}`

  if (activeHighlight) {
    return (
      <div className={toolbarClass} style={toolbarStyle} {...preserveSelectionHandlers}>
        {COLORS.map((c) => (
          <button
            key={c.id}
            type="button"
            className="rf-hl-dot"
            style={{
              backgroundColor: c.hex,
              outline: activeHighlight.color === c.id ? '2px solid #fff' : 'none',
            }}
            title={`Change to ${c.label}`}
            onClick={() => onChangeHighlightColor(activeHighlight.id, c.id)}
          />
        ))}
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
          className="rf-toolbar-action"
          style={{ color: '#fca5a5' }}
          onClick={() => onDeleteHighlight(activeHighlight.id)}
        >
          <Trash2 size={14} strokeWidth={2} />
          <span>{t('selection.remove')}</span>
        </button>
      </div>
    )
  }

  return (
    <div className={toolbarClass} style={toolbarStyle} {...preserveSelectionHandlers}>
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
  )
}
