import { useCallback, useState } from 'react'

/**
 * Read/write a single URL query param. Uses history.replaceState so selecting
 * a tab/problem updates the address bar (shareable, survives reload) without
 * spamming the back-button history.
 */
export function useQueryParam(key: string, fallback: string): [string, (next: string | null) => void] {
  const [value, setValue] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search)
    return params.get(key) ?? fallback
  })

  const set = useCallback(
    (next: string | null) => {
      setValue(next ?? fallback)
      const params = new URLSearchParams(window.location.search)
      if (next == null) params.delete(key)
      else params.set(key, next)
      const qs = params.toString()
      window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname)
    },
    [key, fallback],
  )

  return [value, set]
}
