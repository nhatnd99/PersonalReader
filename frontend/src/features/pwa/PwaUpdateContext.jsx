import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react'

const UPDATE_CHECK_INTERVAL_MS = 30 * 60 * 1000 // 30 minutes
const VISIBILITY_THROTTLE_MS = 60 * 1000 // 1 minute minimum between visibility checks
const LATER_COOLDOWN_MS = 30 * 60 * 1000 // Re-prompt after 30 minutes if user chose Later

const PwaUpdateContext = createContext({
  needRefresh: false,
  isUpdating: false,
  updateError: '',
  offlineReady: false,
  applyUpdate: async () => {},
  dismissUpdate: () => {},
  checkForUpdates: async () => {},
  registerBeforeUpdateHook: () => () => {},
})

export function PwaUpdateProvider({ children }) {
  const [needRefresh, setNeedRefresh] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [updateError, setUpdateError] = useState('')
  const [offlineReady, setOfflineReady] = useState(false)

  const updateSwFnRef = useRef(null)
  const registrationRef = useRef(null)
  const lastCheckAtRef = useRef(0)
  const dismissedAtRef = useRef(0)
  const dismissedWorkerRef = useRef(null)
  const isUpdatingRef = useRef(false)
  const hasReloadedRef = useRef(false)
  const beforeUpdateHooksRef = useRef(new Set())

  const registerBeforeUpdateHook = useCallback((fn) => {
    if (typeof fn !== 'function') return () => {}
    beforeUpdateHooksRef.current.add(fn)
    return () => {
      beforeUpdateHooksRef.current.delete(fn)
    }
  }, [])

  const checkForUpdates = useCallback(async (force = false) => {
    const reg = registrationRef.current
    if (!reg || (typeof navigator !== 'undefined' && !navigator.onLine)) return

    const now = Date.now()
    if (!force && now - lastCheckAtRef.current < VISIBILITY_THROTTLE_MS) {
      return
    }
    lastCheckAtRef.current = now

    try {
      await reg.update()
      // If a waiting worker exists and user's Later cooldown expired, surface the prompt
      if (reg.waiting && dismissedAtRef.current > 0 && now - dismissedAtRef.current >= LATER_COOLDOWN_MS) {
        dismissedAtRef.current = 0
        setNeedRefresh(true)
      }
    } catch (_) {
      // Ignore transient network errors during background update check
    }
  }, [])

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      !('serviceWorker' in navigator) ||
      import.meta.env.VITEST
    ) {
      return
    }

    let cancelled = false
    let intervalId = null

    const triggerReloadOnce = () => {
      if (hasReloadedRef.current) return
      hasReloadedRef.current = true
      window.location.reload()
    }

    const handleControllerChange = () => {
      // Only reload automatically when an explicit update is in progress
      if (isUpdatingRef.current) {
        triggerReloadOnce()
      }
    }

    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange)

    import('virtual:pwa-register')
      .then(({ registerSW }) => {
        if (cancelled) return

        const updateSW = registerSW({
          immediate: true,
          onNeedRefresh() {
            if (cancelled) return
            const waitingSw = registrationRef.current?.waiting || null
            const now = Date.now()

            // Avoid duplicate prompt for the exact same waiting SW within the Later cooldown
            if (
              waitingSw &&
              dismissedWorkerRef.current === waitingSw &&
              now - dismissedAtRef.current < LATER_COOLDOWN_MS
            ) {
              return
            }

            setUpdateError('')
            setNeedRefresh(true)
          },
          onOfflineReady() {
            if (!cancelled) setOfflineReady(true)
          },
          onRegisteredSW(_swUrl, registration) {
            if (cancelled || !registration) return
            registrationRef.current = registration
            lastCheckAtRef.current = Date.now()

            // Initial check on startup
            registration.update().catch(() => {})

            intervalId = setInterval(() => {
              checkForUpdates(true)
            }, UPDATE_CHECK_INTERVAL_MS)
          },
          onRegisterError(err) {
            if (!cancelled && err) {
              console.error('[PWA] Service Worker registration error:', err)
            }
          },
        })

        updateSwFnRef.current = updateSW
      })
      .catch(() => {
        // virtual:pwa-register unavailable in non-PWA dev/test environments
      })

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkForUpdates(false)
      }
    }

    const handleOnline = () => {
      checkForUpdates(true)
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('online', handleOnline)

    return () => {
      cancelled = true
      if (intervalId) clearInterval(intervalId)
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('online', handleOnline)
    }
  }, [checkForUpdates])

  const applyUpdate = useCallback(async () => {
    if (isUpdatingRef.current) return
    isUpdatingRef.current = true
    setIsUpdating(true)
    setUpdateError('')

    try {
      // Flush any pending reading progress / unsaved operations before reloading
      const hooks = Array.from(beforeUpdateHooksRef.current)
      await Promise.allSettled(hooks.map((fn) => Promise.resolve(fn())))

      const updateSW = updateSwFnRef.current
      if (typeof updateSW === 'function') {
        // Tell waiting SW to skipWaiting; controllerchange listener handles reload
        await updateSW(true)
        // Fallback if controllerchange already fired or browser delayed event
        setTimeout(() => {
          if (!hasReloadedRef.current && isUpdatingRef.current) {
            hasReloadedRef.current = true
            window.location.reload()
          }
        }, 2500)
      } else {
        hasReloadedRef.current = true
        window.location.reload()
      }
    } catch (err) {
      isUpdatingRef.current = false
      setIsUpdating(false)
      setUpdateError(err?.message || 'Unable to apply update. Please try again.')
    }
  }, [])

  const dismissUpdate = useCallback(() => {
    if (isUpdatingRef.current) return
    dismissedAtRef.current = Date.now()
    dismissedWorkerRef.current = registrationRef.current?.waiting || null
    setNeedRefresh(false)
    setUpdateError('')
  }, [])

  return (
    <PwaUpdateContext.Provider
      value={{
        needRefresh,
        isUpdating,
        updateError,
        offlineReady,
        applyUpdate,
        dismissUpdate,
        checkForUpdates,
        registerBeforeUpdateHook,
      }}
    >
      {children}
    </PwaUpdateContext.Provider>
  )
}

export function usePwaUpdate() {
  return useContext(PwaUpdateContext)
}
