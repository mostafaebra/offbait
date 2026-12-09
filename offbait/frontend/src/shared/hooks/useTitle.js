import { useEffect } from 'react'

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · OFF BAIT` : 'OFF BAIT — Streetwear'
  }, [title])
}
