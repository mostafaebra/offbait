import { Suspense } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import ErrorBoundary from '../../../shared/components/ErrorBoundary/ErrorBoundary'
import Footer from '../../../shared/components/Footer/Footer'
import Header from '../../../shared/components/Header/Header'
import PageState from '../../../shared/components/PageState/PageState'
import OverlayProvider from '../../providers/OverlayProvider'
import styles from './StoreLayout.module.css'

export default function StoreLayout() {
  const { pathname } = useLocation()
  return (
    <OverlayProvider>
      <a href="#main" className={styles.skip}>Skip to content</a>
      <Header />
      <main id="main" className={styles.main}>
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<PageState />}><Outlet /></Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <ScrollRestoration />
    </OverlayProvider>
  )
}
