import { Capacitor } from '@capacitor/core'

export interface LogEntry {
  id: string
  timestamp: number
  level: 'error' | 'warn' | 'info'
  message: string
  stack?: string
  source?: string
}

const STORAGE_KEY = 'gb-debug-logs'
const MAX_LOGS = 50

/**
 * Menyaring token, JWT, private key, dan credential sensitif sebelum disimpan ke log.
 */
export function redactSensitiveText(input: string): string {
  if (!input) return ''
  return input
    .replace(/-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z0-9 ]*PRIVATE KEY-----/g, '[REDACTED_PRIVATE_KEY]')
    .replace(/\bBearer\s+[A-Za-z0-9\-._~+/]+=*/gi, 'Bearer [REDACTED]')
    .replace(/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g, '[REDACTED_JWT]')
    .replace(
      /((?:"|')?(?:password|passwd|secret|access_token|refresh_token|id_token|apikey|api_key|private_key|service_role_key|webhook_secret|x-webhook-secret|x-internal-secret|authorization|cookie)(?:"|')?\s*[:=]\s*)(?:"[^"]*"|'[^']*'|[^\s,;]+)/gi,
      '$1[REDACTED]',
    )
}

/**
 * Membaca riwayat log dari localStorage
 */
export function getLogs(): LogEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as LogEntry[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

/**
 * Menambahkan entri log baru
 */
export function addLog(
  level: 'error' | 'warn' | 'info',
  message: string,
  stack?: string,
  source?: string
): LogEntry {
  const entry: LogEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
    level,
    message: redactSensitiveText(String(message || 'Unknown error')),
    stack: stack ? redactSensitiveText(String(stack)) : undefined,
    source: source || 'app',
  }

  try {
    const current = getLogs()
    // Simpan terbaru di awal, batasi maksimal MAX_LOGS
    const updated = [entry, ...current].slice(0, MAX_LOGS)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  } catch (err) {
    console.warn('Gagal menyimpan log debug ke storage:', err)
  }

  return entry
}

/**
 * Menghapus seluruh log debug
 */
export function clearLogs(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {}
}

/**
 * Mendapatkan informasi diagnostik sistem / perangkat
 */
export function getSystemDiagnostics(): Record<string, string | number | boolean> {
  return {
    platform: Capacitor.getPlatform(),
    isNative: Capacitor.isNativePlatform(),
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown',
    screenWidth: typeof window !== 'undefined' ? window.innerWidth : 0,
    screenHeight: typeof window !== 'undefined' ? window.innerHeight : 0,
    devicePixelRatio: typeof window !== 'undefined' ? window.devicePixelRatio : 1,
    online: typeof navigator !== 'undefined' ? navigator.onLine : true,
    time: new Date().toISOString(),
  }
}

/**
 * Inisialisasi global error tracker (window.onerror & unhandledrejection)
 */
let isInitialized = false

export function initGlobalLogger(): void {
  if (isInitialized || typeof window === 'undefined') return
  isInitialized = true

  // Tangkap error JavaScript runtime umum
  window.addEventListener('error', (event) => {
    const msg = event.message || 'JavaScript runtime error'
    const stack = event.error?.stack || `${event.filename}:${event.lineno}:${event.colno}`
    addLog('error', msg, stack, 'window.onerror')
  })

  // Tangkap promise unhandled rejection (misal error Dexie / Bluetooth)
  window.addEventListener('unhandledrejection', (event) => {
    let msg = 'Unhandled Promise Rejection'
    let stack: string | undefined

    if (event.reason instanceof Error) {
      msg = event.reason.message
      stack = event.reason.stack
    } else if (typeof event.reason === 'string') {
      msg = event.reason
    } else if (event.reason && typeof event.reason === 'object') {
      try {
        msg = JSON.stringify(event.reason)
      } catch {
        msg = String(event.reason)
      }
    }

    addLog('error', msg, stack, 'unhandledrejection')
  })

  // Intercept console.error agar error yang di-catch & dicatat via console.error tetap terekam
  const originalConsoleError = console.error
  console.error = function (...args: unknown[]) {
    originalConsoleError.apply(console, args)
    try {
      const msg = args
        .map((arg) => (arg instanceof Error ? `${arg.message}\n${arg.stack || ''}` : typeof arg === 'object' ? JSON.stringify(arg) : String(arg)))
        .join(' ')
      if (msg && !msg.includes('Vite') && !msg.includes('Download the React DevTools')) {
        addLog('error', msg.slice(0, 500), undefined, 'console.error')
      }
    } catch {}
  }
}

