import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import MovieDetailPage from './MovieDetailPage'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const charade = {
  id: 'id-1',
  title: 'Charade',
  releaseYear: 1963,
  runtimeMinutes: 113,
  description: 'A romantic comedy mystery film.',
  descriptionSourceUrl: 'https://en.wikipedia.org/wiki/Charade_(1963_film)',
  posterUrl: null,
}

// Render at a real URL, so useParams() reads the id the same way it does in the app.
function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/movies/:id" element={<MovieDetailPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

test('shows the movie and credits its description source', async () => {
  const fetchMock = vi.fn().mockResolvedValue(Response.json(charade))
  vi.stubGlobal('fetch', fetchMock)

  renderAt('/movies/id-1')

  expect(await screen.findByRole('heading', { name: 'Charade' })).toBeTruthy()
  expect(fetchMock.mock.calls[0][0]).toBe('/api/movies/id-1')
  expect(screen.getByText('1963 · 113 min')).toBeTruthy()
  expect(screen.getByText('A romantic comedy mystery film.')).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Wikipedia' }).getAttribute('href')).toBe(charade.descriptionSourceUrl)
})

test('leaves out the runtime when it is unknown', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ ...charade, runtimeMinutes: null })))

  renderAt('/movies/id-1')

  expect(await screen.findByText('1963')).toBeTruthy()
})

test.each([404, 400])('shows "Movie not found" when the API answers %i', async (status) => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status })))

  renderAt('/movies/whatever')

  expect(await screen.findByRole('heading', { name: 'Movie not found' })).toBeTruthy()
})

test('shows an error when the backend fails', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 500 })))

  renderAt('/movies/id-1')

  expect((await screen.findByRole('alert')).textContent).toContain("Couldn't load this movie")
})
