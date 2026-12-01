import { cleanup, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { renderWithQueryClient } from '@/test-utils'
import MovieListPage from './MovieListPage'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function renderPage() {
  renderWithQueryClient(
    <MemoryRouter>
      <MovieListPage />
    </MemoryRouter>,
  )
}

test('shows placeholders while loading', () => {
  // A fetch that never answers keeps the page in its loading state.
  vi.stubGlobal('fetch', vi.fn().mockReturnValue(new Promise(() => {})))

  renderPage()

  expect(screen.getByLabelText('Loading movies')).toBeTruthy()
})

test('lists movies as links to their detail pages', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(
      Response.json([
        { id: 'id-1', title: 'Charade', releaseYear: 1963, posterUrl: null, genres: [{ id: 'g-1', name: 'Mystery' }] },
        { id: 'id-2', title: 'Metropolis', releaseYear: 1927, posterUrl: null, genres: [] },
      ]),
    ),
  )

  renderPage()

  const link = await screen.findByRole('link', { name: /Charade/ })
  expect(link.getAttribute('href')).toBe('/movies/id-1')
  expect(screen.getByText('1927')).toBeTruthy()
  expect(screen.getByRole('list', { name: 'Genres' }).textContent).toBe('Mystery')
  expect(screen.getAllByRole('link', { name: /Charade|Metropolis/ })).toHaveLength(2)
})

test('shows a message when the list is empty', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json([])))

  renderPage()

  expect(await screen.findByText('No movies yet.')).toBeTruthy()
})

test('shows an error when the backend fails', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 500 })))

  renderPage()

  expect((await screen.findByRole('alert')).textContent).toContain("Couldn't load the movies")
})

test('links to the page for adding a movie', () => {
  vi.stubGlobal('fetch', vi.fn().mockReturnValue(new Promise(() => {})))

  renderPage()

  expect(screen.getByRole('link', { name: 'Add movie' }).getAttribute('href')).toBe('/movies/new')
})
