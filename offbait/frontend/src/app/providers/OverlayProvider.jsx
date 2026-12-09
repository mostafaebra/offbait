import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router'
import MenuDrawer from '../../shared/components/MenuDrawer/MenuDrawer'
import QuickAddSheet from '../../shared/components/QuickAddSheet/QuickAddSheet'
import SearchOverlay from '../../shared/components/SearchOverlay/SearchOverlay'

const OverlayContext = createContext(null)
export const useOverlays = () => useContext(OverlayContext)

/** Menu, search and quick add can be opened from anywhere; only one at a time. */
export default function OverlayProvider({ children }) {
  const [overlay, setOverlay] = useState(null)
  const { pathname } = useLocation()
  const close = useCallback(() => setOverlay(null), [])
  useEffect(close, [pathname, close])

  const actions = useMemo(() => ({
    openMenu: () => setOverlay({ type: 'menu' }),
    openSearch: () => setOverlay({ type: 'search' }),
    openQuickAdd: (slug, color) => setOverlay({ type: 'quickAdd', slug, color }),
  }), [])

  return (
    <OverlayContext.Provider value={actions}>
      {children}
      {overlay?.type === 'menu' && <MenuDrawer onClose={close} onSearch={actions.openSearch} />}
      {overlay?.type === 'search' && <SearchOverlay onClose={close} />}
      {overlay?.type === 'quickAdd' && <QuickAddSheet slug={overlay.slug} color={overlay.color} onClose={close} />}
    </OverlayContext.Provider>
  )
}
