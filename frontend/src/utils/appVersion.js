/* global __APP_VERSION__, __APP_COMMIT__, __APP_BUILD_TIME__ */

export const APP_BUILD_INFO = {
  version: typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.0.1',
  commit: typeof __APP_COMMIT__ !== 'undefined' ? __APP_COMMIT__ : 'dev',
  buildTime: typeof __APP_BUILD_TIME__ !== 'undefined' ? __APP_BUILD_TIME__ : '',
}

if (typeof window !== 'undefined') {
  window.__READFLOW_VERSION__ = APP_BUILD_INFO
}

export function formatBuildLabel(info = APP_BUILD_INFO) {
  const shortTime = info.buildTime ? info.buildTime.slice(0, 16).replace('T', ' ') + ' UTC' : ''
  return shortTime ? `v${info.version} (${info.commit}) · ${shortTime}` : `v${info.version} (${info.commit})`
}
