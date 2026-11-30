import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import MovieListPage from './MovieListPage'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function renderPage() {
  render(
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
        { id: 'id-1', title: 'Charade', releaseYear: 1963, posterUrl: null },
        { id: 'id-2', title: 'Metropolis', releaseYear: 1927, posterUrl: null },
      ]),
    ),
  )

  renderPage()

  const link = await screen.findByRole('link', { name: /Charade/ })
  expect(link.getAttribute('href')).toBe('/movies/id-1')
  expect(screen.getByText('1927')).toBeTruthy()
  expect(screen.getAllByRole('listitem')).toHaveLength(2)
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
