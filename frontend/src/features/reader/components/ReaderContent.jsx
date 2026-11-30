import React, { useMemo, useEffect, useRef } from 'react'
import { sanitizeAndAnnotateChunkHtml } from '../utils/htmlParser.js'
import { createAnchorFromSelection, applyHighlightsToContainer } from '../utils/textAnchor.js'

const FONT_MAP = {
  serif: "Georgia, Cambria, 'Times New Roman', Times, serif",
  sans: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
}

export default function ReaderContent({
  contents = [],
  preferences,
  containerRef,
  highlights = [],
  onSelectionChange,
  onClickHighlight,
}) {
  const proseRef = useRef(null)
  const onSelectionChangeRef = useRef(onSelectionChange)
  onSelectionChangeRef.current = onSelectionChange

  const lastSelectionKeyRef = useRef(null)
  const isPointerDownRef = useRef(false)
  const selectionTimerRef = useRef(null)

  const annotatedChunks = useMemo(() => {
    return contents.map((chunk) => ({
      ...chunk,
      renderedHtml: sanitizeAndAnnotateChunkHtml(chunk.contentHtml, chunk.sequence),
    }))
  }, [contents])

  // Restore persisted highlights whenever chunks or highlights list changes
  useEffect(() => {
    applyHighlightsToContainer(proseRef.current, highlights)
  }, [annotatedChunks, highlights])

  // Cross-device native text selection via selectionchange + pointer lifecycle
  useEffect(() => {
    const proseEl = proseRef.current
    if (!proseEl) return

    const evaluateSelection = () => {
      const cb = onSelectionChangeRef.current
      if (!cb) return
      const anchor = createAnchorFromSelection(proseEl)
      const nextKey = anchor ? anchor.selectionKey : null

      if (nextKey === lastSelectionKeyRef.current) {
        return
      }
      lastSelectionKeyRef.current = nextKey
      cb(anchor)
    }

    const scheduleEvaluation = (delayMs) => {
      if (selectionTimerRef.current) {
        clearTimeout(selectionTimerRef.current)
      }
      selectionTimerRef.current = setTimeout(evaluateSelection, delayMs)
    }

    const handleSelectionChange = () => {
      // Wait slightly longer while touch/mouse is still held down so mobile handles settle
      scheduleEvaluation(isPointerDownRef.current ? 180 : 80)
    }

    const handlePointerDown = () => {
      isPointerDownRef.current = true
    }

    const handlePointerUp = () => {
      isPointerDownRef.current = false
      scheduleEvaluation(40)
    }

    document.addEventListener('selectionchange', handleSelectionChange)
    proseEl.addEventListener('pointerdown', handlePointerDown, { passive: true })
    window.addEventListener('pointerup', handlePointerUp, { passive: true })
    window.addEventListener('pointercancel', handlePointerUp, { passive: true })

    return () => {
      if (selectionTimerRef.current) {
        clearTimeout(selectionTimerRef.current)
      }
      document.removeEventListener('selectionchange', handleSelectionChange)
      proseEl.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('pointercancel', handlePointerUp)
    }
  }, [])

  const handleProseClick = (e) => {
    // Do not hijack click as "edit highlight" when user just finished selecting text
    const sel = window.getSelection ? window.getSelection() : null
    if (sel && !sel.isCollapsed && sel.toString().replace(/\s+/g, ' ').trim().length > 0) {
      return
    }

    const mark = e.target.closest ? e.target.closest('mark[data-highlight-id]') : null
    if (mark && onClickHighlight) {
      const hlId = mark.getAttribute('data-highlight-id')
      const found = highlights.find((h) => h.id === hlId)
      if (found) {
        onClickHighlight({
          ...found,
          rect: mark.getBoundingClientRect(),
        })
      }
    }
  }

  const proseStyle = {
    '--reader-font-size': `${preferences.fontSize || 18}px`,
    '--reader-line-height': preferences.lineHeight || 1.75,
    '--reader-width': `${preferences.contentWidth || 720}px`,
    '--reader-para-spacing': `${preferences.paragraphSpacing || 1}em`,
    '--reader-font-family': FONT_MAP[preferences.fontFamily] || FONT_MAP.serif,
  }

  return (
    <div ref={containerRef} className="rf-reader-scroll">
      <article ref={proseRef} className="rf-reader-prose" style={proseStyle} onClick={handleProseClick}>
        {annotatedChunks.length === 0 ? (
          <p style={{ color: 'var(--r-muted)', textAlign: 'center', marginTop: '3rem' }}>
            No readable content found for this book.
          </p>
        ) : (
          annotatedChunks.map((chunk) => (
            <div
              key={chunk.id || chunk.sequence}
              data-chunk-sequence={chunk.sequence}
              dangerouslySetInnerHTML={{ __html: chunk.renderedHtml }}
            />
          ))
        )}
      </article>
    </div>
  )
}
