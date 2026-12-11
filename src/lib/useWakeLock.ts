import { useEffect, useRef } from 'react'

export function useWakeLock(isActive: boolean) {
  const sentinelRef = useRef<WakeLockSentinel | null>(null)

  useEffect(() => {
    if (!isActive || !('wakeLock' in navigator)) return

    let isMounted = true

    const requestLock = async () => {
      try {
        const sentinel = await navigator.wakeLock.request('screen')
        if (isMounted) {
          sentinelRef.current = sentinel
        } else {
          sentinel.release()
        }
      } catch (err) {
        // Wake lock can fail if battery saver is on or document not visible
        console.warn('Wake Lock tidak dapat diaktifkan:', err)
      }
    }

    requestLock()

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isActive) {
        requestLock()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      isMounted = false
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      if (sentinelRef.current) {
        sentinelRef.current.release().catch(() => {})
        sentinelRef.current = null
      }
    }
  }, [isActive])
}

