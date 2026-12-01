import { cleanup, fireEvent, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { renderWithQueryClient } from '@/test-utils'
import MovieDetailPage from './MovieDetailPage'

// jsdom (the fake browser in tests) has no showModal() yet; these stand-ins just open and close the dialog.
beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
  }
})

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
  genres: [
    { id: 'g-mystery', name: 'Mystery' },
    { id: 'g-romance', name: 'Romance' },
  ],
}

// Render at a real URL, so useParams() reads the id the same way it does in the app.
function renderAt(path: string) {
  renderWithQueryClient(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/movies/:id" element={<MovieDetailPage />} />
        <Route path="/" element={<p>Movie list</p>} />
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

test('shows no credit line for a description without a source', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ ...charade, descriptionSourceUrl: null })))

  renderAt('/movies/id-1')

  expect(await screen.findByRole('heading', { name: 'Charade' })).toBeTruthy()
  expect(screen.queryByText(/Description adapted from/)).toBeNull()
})

test('shows the genres and links to the edit page', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(charade)))

  renderAt('/movies/id-1')

  const genres = await screen.findByRole('list', { name: 'Genres' })
  expect(within(genres).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Mystery', 'Romance'])
  expect(screen.getByRole('link', { name: 'Edit' }).getAttribute('href')).toBe('/movies/id-1/edit')
})

test('deletes the movie only after confirming, then goes to the list', async () => {
  const fetchMock = vi.fn(async (_path: string, init?: RequestInit) =>
    init?.method === 'DELETE' ? new Response(null, { status: 204 }) : Response.json(charade),
  )
  vi.stubGlobal('fetch', fetchMock)
  renderAt('/movies/id-1')

  fireEvent.click(await screen.findByRole('button', { name: 'Delete' }))
  const dialog = screen.getByRole('dialog', { name: 'Delete “Charade”?' })
  expect(fetchMock.mock.calls.some(([, init]) => init?.method === 'DELETE')).toBe(false)

  fireEvent.click(within(dialog).getByRole('button', { name: 'Delete' }))

  expect(await screen.findByText('Movie list')).toBeTruthy()
  expect(fetchMock).toHaveBeenCalledWith('/api/movies/id-1', expect.objectContaining({ method: 'DELETE' }))
})

test('cancelling the dialog deletes nothing', async () => {
  const fetchMock = vi.fn().mockResolvedValue(Response.json(charade))
  vi.stubGlobal('fetch', fetchMock)
  renderAt('/movies/id-1')

  fireEvent.click(await screen.findByRole('button', { name: 'Delete' }))
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

  expect((screen.getByRole('dialog', { hidden: true }) as HTMLDialogElement).open).toBe(false)
  expect(fetchMock.mock.calls.some(([, init]) => init?.method === 'DELETE')).toBe(false)
})
