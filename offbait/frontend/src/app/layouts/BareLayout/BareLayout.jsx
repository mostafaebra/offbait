import { Suspense } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import ErrorBoundary from '../../../shared/components/ErrorBoundary/ErrorBoundary'
import PageState from '../../../shared/components/PageState/PageState'
import styles from './BareLayout.module.css'

/** Full-screen pages without header or footer: welcome, sign-in, order confirmation. */
export default function BareLayout() {
  const { pathname } = useLocation()
  return (
    <main className={styles.main}>
      <ErrorBoundary key={pathname}>
        <Suspense fallback={<PageState />}><Outlet /></Suspense>
      </ErrorBoundary>
      <ScrollRestoration />
    </main>
  )
}
