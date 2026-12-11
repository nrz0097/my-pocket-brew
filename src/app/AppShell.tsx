import { useState, useEffect, useRef } from 'react'
import { NavLink, Outlet, ScrollRestoration, useLocation, useNavigate } from 'react-router'
import { App } from '@capacitor/app'
import {
  HouseIcon,
  CoffeeIcon,
  DropIcon,
  BookOpenIcon,
  DotsThreeOutlineIcon,
  type Icon,
} from '@phosphor-icons/react'
import { Onboarding, ONBOARDING_STORAGE_KEY } from '../components/Onboarding'
import { useDialog } from '../components/dialog'
import { triggerHaptic } from '../lib/haptic'
import styles from './AppShell.module.css'

const TABS: { to: string; label: string; icon: Icon; end?: boolean }[] = [
  { to: '/', label: 'Home', icon: HouseIcon, end: true },
  { to: '/dial-in', label: 'Dial-in', icon: CoffeeIcon },
  { to: '/brew', label: 'Pour', icon: DropIcon },
  { to: '/resep', label: 'Resep', icon: BookOpenIcon },
  { to: '/other', label: 'Other', icon: DotsThreeOutlineIcon },
]

const TOP_LEVEL_PATHS = ['/', '/dial-in', '/brew', '/pour', '/resep', '/menu', '/other']

function isTabActive(tabTo: string, currentPath: string): boolean {
  if (tabTo === '/') {
    return currentPath === '/'
  }
  if (tabTo === '/dial-in') {
    return (
      currentPath.startsWith('/dial-in') ||
      currentPath.startsWith('/espresso') ||
      currentPath.startsWith('/riwayat')
    )
  }
  if (tabTo === '/brew') {
    return (
      currentPath.startsWith('/brew') ||
      currentPath.startsWith('/pour')
    )
  }
  if (tabTo === '/resep') {
    return (
      currentPath.startsWith('/resep') ||
      currentPath.startsWith('/menu')
    )
  }
  if (tabTo === '/other') {
    return (
      currentPath.startsWith('/other') ||
      currentPath.startsWith('/journal') ||
      currentPath.startsWith('/data') ||
      currentPath.startsWith('/pengaturan')
    )
  }
  return false
}

export function AppShell() {
  const location = useLocation()
  const navigate = useNavigate()
  const dialog = useDialog()
  const [showOnboarding, setShowOnboarding] = useState(false)
  const lastBackPressRef = useRef<number>(0)
  const locationRef = useRef(location.pathname)
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    locationRef.current = location.pathname
    mainRef.current?.scrollTo({ top: 0 })
  }, [location.pathname])

  useEffect(() => {
    // Tampilkan onboarding hanya saat pertama kali membuka aplikasi
    const completed = localStorage.getItem(ONBOARDING_STORAGE_KEY)
    if (!completed) {
      setShowOnboarding(true)
    }

    // Listener jika pengguna ingin membuka kembali onboarding dari menu Other
    const handleReplay = () => setShowOnboarding(true)
    window.addEventListener('gb:open-onboarding', handleReplay)
    return () => window.removeEventListener('gb:open-onboarding', handleReplay)
  }, [])

  // Fitur Android: Tekan tombol back 2 kali untuk keluar
  useEffect(() => {
    let removeListener: (() => void) | null = null

    App.addListener('backButton', () => {
      const current = locationRef.current
      const isTopLevel = TOP_LEVEL_PATHS.includes(current)

      if (!isTopLevel) {
        navigate(-1)
        return
      }

      const now = Date.now()
      if (now - lastBackPressRef.current < 2000) {
        App.exitApp()
      } else {
        lastBackPressRef.current = now
        dialog.toast.info('Tekan sekali lagi untuk keluar')
      }
    }).then((handle) => {
      removeListener = () => handle.remove()
    }).catch(() => {})

    return () => {
      removeListener?.()
    }
  }, [navigate, dialog])

  return (
    <div className={styles.shell}>
      {/* Onboarding Screen saat aplikasi baru dibuka */}
      {showOnboarding && (
        <Onboarding onComplete={() => setShowOnboarding(false)} />
      )}

      {/* Solid Status Bar Shield: Mencegah konten menabrak ikon status bar saat discroll */}
      <div className={styles.statusBarShield} aria-hidden="true" />

      {/* Otomatis memulihkan posisi scroll saat pengguna menekan tombol kembali (Back) */}
      <ScrollRestoration />

      <main ref={mainRef} className={styles.main}>
        <div key={location.pathname} className={styles.pageContent}>
          <Outlet />
        </div>
      </main>
      <nav className={styles.nav} aria-label="Navigasi utama">
        <ul className={styles.tabs}>
          {TABS.map(({ to, label, icon: TabIcon, end }) => {
            const active = isTabActive(to, location.pathname)
            return (
              <li key={to} className={styles.tabItem}>
                <NavLink
                  to={to}
                  end={end}
                  className={styles.tab}
                  onClick={() => triggerHaptic('light')}
                >
                  <TabIcon
                    size={22}
                    weight={active ? 'fill' : 'regular'}
                    className={`${styles.tabIcon} ${active ? styles.tabIconActive : ''}`}
                    aria-hidden="true"
                  />
                  <span className={`${styles.tabLabel} ${active ? styles.tabLabelActive : ''}`}>
                    {label}
                  </span>
                </NavLink>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}
