import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics'

/**
 * Haptic Feedback Helper untuk PWA / Android Native
 * Memanfaatkan @capacitor/haptics pada platform native
 * dan fallback ke navigator.vibrate() pada browser web.
 */

export type HapticType = 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'timer'

const PATTERNS: Record<HapticType, number | number[]> = {
  light: 15,
  medium: 30,
  heavy: 45,
  success: [20, 50, 25],
  warning: [40, 60, 40],
  timer: [100, 100, 150],
}

export function triggerHaptic(type: HapticType = 'light'): void {
  // 1. Coba gunakan native Capacitor Haptics
  try {
    switch (type) {
      case 'light':
        Haptics.impact({ style: ImpactStyle.Light }).catch(() => fallbackVibrate(type))
        return
      case 'medium':
        Haptics.impact({ style: ImpactStyle.Medium }).catch(() => fallbackVibrate(type))
        return
      case 'heavy':
        Haptics.impact({ style: ImpactStyle.Heavy }).catch(() => fallbackVibrate(type))
        return
      case 'success':
        Haptics.notification({ type: NotificationType.Success }).catch(() => fallbackVibrate(type))
        return
      case 'warning':
        Haptics.notification({ type: NotificationType.Warning }).catch(() => fallbackVibrate(type))
        return
      case 'timer':
        Haptics.vibrate({ duration: 300 }).catch(() => fallbackVibrate(type))
        return
      default:
        Haptics.impact({ style: ImpactStyle.Light }).catch(() => fallbackVibrate(type))
        return
    }
  } catch {
    fallbackVibrate(type)
  }
}

function fallbackVibrate(type: HapticType): void {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      const pattern = PATTERNS[type]
      navigator.vibrate(pattern)
    }
  } catch {
    // Abaikan jika tidak didukung
  }
}
