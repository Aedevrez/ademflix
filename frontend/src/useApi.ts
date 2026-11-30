import { useEffect, useState } from 'react'
import { getJson } from './api'

export type ApiState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: Error }
  | { status: 'success'; data: T }

// Loads JSON from `path` and reloads whenever `path` changes.
export function useApi<T>(path: string): ApiState<T> {
  // Remember which path a result belongs to; a result for an old path means "still loading the new one".
  const [result, setResult] = useState<{ path: string; state: ApiState<T> } | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    getJson<T>(path, controller.signal)
      .then((data) => setResult({ path, state: { status: 'success', data } }))
      .catch((error: unknown) => {
        // Aborting is us leaving the page or switching path, not a failure to show.
        if (controller.signal.aborted) return
        const asError = error instanceof Error ? error : new Error(String(error))
        setResult({ path, state: { status: 'error', error: asError } })
      })

    return () => controller.abort()
  }, [path])

  return result?.path === path ? result.state : { status: 'loading' }
}
