import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { Capacitor } from '@capacitor/core'
import { StatusBar, Style } from '@capacitor/status-bar'
import { TemaContext, type PilihanTema } from './temaContext'

const KEY = 'gb-tema'
const media = () => window.matchMedia('(prefers-color-scheme: dark)')

function bacaTema(): PilihanTema {
  const v = localStorage.getItem(KEY)
  return v === 'terang' || v === 'gelap' ? v : 'sistem'
}

async function terapkan(pilihan: PilihanTema) {
  const gelap = pilihan === 'gelap' || (pilihan === 'sistem' && media().matches)
  document.documentElement.dataset.theme = gelap ? 'dark' : 'light'

  const bgHex = gelap ? '#0C0E12' : '#F8F9FA'
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', bgHex)

  // Kontrol warna ikon & latar status bar Android secara native (Solid, Mengikuti Tema)
  if (Capacitor.isNativePlatform()) {
    try {
      await StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {})
      if (gelap) {
        // Latar status bar gelap solid -> Ikon putih/terang
        await StatusBar.setStyle({ style: Style.Dark })
        await StatusBar.setBackgroundColor({ color: '#0C0E12' })
      } else {
        // Latar status bar terang solid -> Ikon hitam/gelap
        await StatusBar.setStyle({ style: Style.Light })
        await StatusBar.setBackgroundColor({ color: '#F8F9FA' })
      }
    } catch {
      // Abaikan jika status bar plugin belum siap
    }
  }
}

// Terapkan segera saat runtime load tanpa menunggu mount
terapkan(bacaTema()).catch(() => {})

export function TemaProvider({ children }: { children: ReactNode }) {
  const [tema, setTemaState] = useState<PilihanTema>(bacaTema)

  useEffect(() => {
    terapkan(tema)
    if (tema !== 'sistem') return
    const mq = media()
    const onChange = () => terapkan('sistem')
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [tema])

  const setTema = useCallback((t: PilihanTema) => {
    localStorage.setItem(KEY, t)
    setTemaState(t)
  }, [])

  return <TemaContext.Provider value={{ tema, setTema }}>{children}</TemaContext.Provider>
}
