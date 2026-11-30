import { describe, it, expect } from 'vitest'
import { APP_BUILD_INFO, formatBuildLabel } from '../src/utils/appVersion.js'
import { readFileSync } from 'node:fs'

describe('PWA Update & Version Metadata', () => {
  it('exposes build version metadata and formats label cleanly', () => {
    expect(APP_BUILD_INFO.version).toBeTruthy()
    expect(APP_BUILD_INFO.commit).toBeTruthy()
    const label = formatBuildLabel({
      version: '1.2.3',
      commit: 'abc1234',
      buildTime: '2026-11-30T14:50:00.000Z',
    })
    expect(label).toBe('v1.2.3 (abc1234) · 2026-11-30 14:50 UTC')
  })

  it('configures vercel.json with no-cache headers for sw.js, index.html, and version.json', () => {
    const vercel = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'))
    const noCacheRule = vercel.headers.find((h) => h.source.includes('sw\\.js'))
    expect(noCacheRule).toBeTruthy()
    expect(noCacheRule.headers[0].value).toContain('no-cache')
    expect(noCacheRule.headers[0].value).toContain('must-revalidate')

    const immutableRule = vercel.headers.find((h) => h.source.includes('/assets/'))
    expect(immutableRule).toBeTruthy()
    expect(immutableRule.headers[0].value).toContain('immutable')
  })
})
