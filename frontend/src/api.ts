// Types mirror the backend's GenreSummary, MovieSummary, MovieDetails and MovieRequest records.
export type Genre = {
  id: string
  name: string
}

export type MovieSummary = {
  id: string
  title: string
  releaseYear: number
  posterUrl: string | null
  genres: Genre[]
}

export type MovieDetails = MovieSummary & {
  runtimeMinutes: number | null
  description: string
  descriptionSourceUrl: string | null
}

export type MovieRequest = {
  title: string
  releaseYear: number
  runtimeMinutes: number | null
  description: string
  descriptionSourceUrl: string | null
  genreIds: string[]
}

// The parts of a Problem Details body (RFC 9457) that the UI shows.
type Problem = {
  detail?: string
  errors?: Record<string, string>
}

// Thrown for any non-2xx response, so callers can tell "not found" (404) apart from other failures.
export class ApiError extends Error {
  status: number
  // The server's explanation, e.g. "A movie with this title and year already exists".
  detail?: string
  // For invalid input (400): field name -> message, to show next to each form field.
  fieldErrors: Record<string, string>

  constructor(status: number, problem: Problem = {}) {
    super(`Request failed with status ${status}`)
    this.status = status
    this.detail = problem.detail
    this.fieldErrors = problem.errors ?? {}
  }
}

const TIMEOUT_MS = 10_000

export async function getJson<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(path, {
    headers: { Accept: 'application/json' },
    // Stop on whichever comes first: the caller cancelling, or the timeout.
    signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
  })
  await throwIfFailed(response)
  return (await response.json()) as T
}

export async function sendJson<T>(method: 'POST' | 'PUT', path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  await throwIfFailed(response)
  return (await response.json()) as T
}

export async function deleteMovie(id: string): Promise<void> {
  const response = await fetch(`/api/movies/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  await throwIfFailed(response)
}

async function throwIfFailed(response: Response): Promise<void> {
  if (response.ok) return
  // Only our backend sends Problem Details; a proxy error page (e.g. nginx's 502) is HTML, so don't parse it.
  const isProblem = response.headers.get('Content-Type')?.startsWith('application/problem+json')
  throw new ApiError(response.status, isProblem ? ((await response.json()) as Problem) : {})
}
