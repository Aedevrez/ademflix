// Types mirror the backend's MovieSummary and MovieDetails records.
export type MovieSummary = {
  id: string
  title: string
  releaseYear: number
  posterUrl: string | null
}

export type MovieDetails = MovieSummary & {
  runtimeMinutes: number | null
  description: string
  descriptionSourceUrl: string
}

// Thrown for any non-2xx response, so callers can tell "not found" (404) apart from other failures.
export class ApiError extends Error {
  status: number

  constructor(status: number) {
    super(`Request failed with status ${status}`)
    this.status = status
  }
}

const TIMEOUT_MS = 10_000

export async function getJson<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(path, {
    headers: { Accept: 'application/json' },
    // Stop on whichever comes first: the caller cancelling, or the timeout.
    signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
  })
  if (!response.ok) {
    throw new ApiError(response.status)
  }
  return (await response.json()) as T
}
