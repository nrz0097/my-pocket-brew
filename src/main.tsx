import React, { Suspense, lazy, type ReactNode } from 'react'
import ReactDOM from 'react-dom/client'
import { createHashRouter, RouterProvider } from 'react-router'
import '@fontsource-variable/plus-jakarta-sans'
import './styles/tokens.css'
import './styles/base.css'

import { initGlobalLogger } from './lib/logger'
import { TemaProvider } from './lib/tema'
import { DialogProvider } from './components/dialog'
import { SplashScreen } from '@capacitor/splash-screen'
import { AppShell } from './app/AppShell'
import { BarPage } from './features/bar/BarPage'
import { RiwayatPage } from './features/espresso/RiwayatPage'
import { BrewPage } from './features/brew/BrewPage'
import { ResepPage } from './features/resep/ResepPage'
import { SkeletonCardGrid } from './components/Skeleton'

// Route-based code splitting untuk halaman sekunder, form, dan detail
const EspressoPage = lazy(() =>
  import('./features/espresso/EspressoPage').then((m) => ({ default: m.EspressoPage })),
)
const DetailKalibrasiPage = lazy(() =>
  import('./features/espresso/DetailKalibrasiPage').then((m) => ({
    default: m.DetailKalibrasiPage,
  })),
)
const EditKalibrasiPage = lazy(() =>
  import('./features/espresso/EditKalibrasiPage').then((m) => ({ default: m.EditKalibrasiPage })),
)
const DetailPourPage = lazy(() =>
  import('./features/brew/DetailPourPage').then((m) => ({ default: m.DetailPourPage })),
)
const FormResepPourPage = lazy(() =>
  import('./features/brew/FormResepPourPage').then((m) => ({ default: m.FormResepPourPage })),
)
const DetailResepPage = lazy(() =>
  import('./features/resep/DetailResepPage').then((m) => ({ default: m.DetailResepPage })),
)
const FormResepMenuPage = lazy(() =>
  import('./features/resep/FormResepMenuPage').then((m) => ({ default: m.FormResepMenuPage })),
)
const OtherPage = lazy(() =>
  import('./features/other/OtherPage').then((m) => ({ default: m.OtherPage })),
)
const CoffeeJournalPage = lazy(() =>
  import('./features/journal/CoffeeJournalPage').then((m) => ({ default: m.CoffeeJournalPage })),
)
const DetailJournalPage = lazy(() =>
  import('./features/journal/DetailJournalPage').then((m) => ({ default: m.DetailJournalPage })),
)
const FormJournalPage = lazy(() =>
  import('./features/journal/FormJournalPage').then((m) => ({ default: m.FormJournalPage })),
)

function LazyRoute({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div style={{ paddingTop: 'calc(var(--space-6) + env(safe-area-inset-top, 0px))' }}>
          <SkeletonCardGrid count={4} />
        </div>
      }
    >
      {children}
    </Suspense>
  )
}

const router = createHashRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <BarPage /> },
      // Tab utama Dial-in
      { path: 'dial-in', element: <RiwayatPage /> },
      { path: 'dial-in/riwayat', element: <RiwayatPage /> },
      // Formulir pencatatan dial-in baru & edit
      { path: 'dial-in/baru', element: <LazyRoute><EspressoPage /></LazyRoute> },
      { path: 'dial-in/form', element: <LazyRoute><EspressoPage /></LazyRoute> },
      { path: 'dial-in/edit/:id', element: <LazyRoute><EditKalibrasiPage /></LazyRoute> },
      // Detail kalibrasi
      { path: 'dial-in/riwayat/:id', element: <LazyRoute><DetailKalibrasiPage /></LazyRoute> },
      { path: 'dial-in/:id', element: <LazyRoute><DetailKalibrasiPage /></LazyRoute> },
      // Resep Menu Bar
      { path: 'resep', element: <ResepPage /> },
      { path: 'resep/baru', element: <LazyRoute><FormResepMenuPage /></LazyRoute> },
      { path: 'resep/edit/:id', element: <LazyRoute><FormResepMenuPage /></LazyRoute> },
      { path: 'resep/:id', element: <LazyRoute><DetailResepPage /></LazyRoute> },
      { path: 'menu', element: <ResepPage /> },
      { path: 'menu/baru', element: <LazyRoute><FormResepMenuPage /></LazyRoute> },
      { path: 'menu/edit/:id', element: <LazyRoute><FormResepMenuPage /></LazyRoute> },
      { path: 'menu/:id', element: <LazyRoute><DetailResepPage /></LazyRoute> },
      // Manual Brew (Pour)
      { path: 'brew', element: <BrewPage /> },
      { path: 'brew/baru', element: <LazyRoute><FormResepPourPage /></LazyRoute> },
      { path: 'brew/edit/:id', element: <LazyRoute><FormResepPourPage /></LazyRoute> },
      { path: 'brew/:id', element: <LazyRoute><DetailPourPage /></LazyRoute> },
      { path: 'pour', element: <BrewPage /> },
      { path: 'pour/baru', element: <LazyRoute><FormResepPourPage /></LazyRoute> },
      { path: 'pour/edit/:id', element: <LazyRoute><FormResepPourPage /></LazyRoute> },
      { path: 'pour/:id', element: <LazyRoute><DetailPourPage /></LazyRoute> },
      // Alias rute tambahan
      { path: 'espresso', element: <LazyRoute><EspressoPage /></LazyRoute> },
      { path: 'riwayat', element: <RiwayatPage /> },
      { path: 'riwayat/:id', element: <LazyRoute><DetailKalibrasiPage /></LazyRoute> },
      { path: 'other', element: <LazyRoute><OtherPage /></LazyRoute> },
      { path: 'other/compass', element: <LazyRoute><OtherPage initialView="brew-compass" /></LazyRoute> },
      // Coffee Journal (Etalase Koleksi Bungkus Kopi)
      { path: 'journal', element: <LazyRoute><CoffeeJournalPage /></LazyRoute> },
      { path: 'journal/baru', element: <LazyRoute><FormJournalPage /></LazyRoute> },
      { path: 'journal/edit/:id', element: <LazyRoute><FormJournalPage /></LazyRoute> },
      { path: 'journal/:id', element: <LazyRoute><DetailJournalPage /></LazyRoute> },
      { path: 'data', element: <LazyRoute><OtherPage /></LazyRoute> },
      { path: 'pengaturan', element: <LazyRoute><OtherPage /></LazyRoute> },
      { path: 'tentang', element: <LazyRoute><OtherPage initialView="about" /></LazyRoute> },
      { path: 'about', element: <LazyRoute><OtherPage initialView="about" /></LazyRoute> },
    ],
  },
])

// Aktifkan pelacak error runtime untuk mode debug
initGlobalLogger()

const rootElement = document.getElementById('root')
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <TemaProvider>
        <DialogProvider>
          <RouterProvider router={router} />
        </DialogProvider>
      </TemaProvider>
    </React.StrictMode>,
  )

  // Tampilkan splashscreen selama 1.8 detik lalu tutup dengan transisi fade-out halus
  setTimeout(() => {
    SplashScreen.hide({ fadeOutDuration: 400 }).catch(() => {})
  }, 1800)
}

