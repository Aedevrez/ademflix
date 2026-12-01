import { cleanup, fireEvent, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { renderWithQueryClient } from '@/test-utils'
import MovieFormPage from './MovieFormPage'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const genres = [
  { id: 'g-comedy', name: 'Comedy' },
  { id: 'g-horror', name: 'Horror' },
  { id: 'g-mystery', name: 'Mystery' },
]

const charade = {
  id: 'id-1',
  title: 'Charade',
  releaseYear: 1963,
  runtimeMinutes: 113,
  description: 'A romantic comedy mystery film.',
  descriptionSourceUrl: 'https://en.wikipedia.org/wiki/Charade_(1963_film)',
  posterUrl: null,
  genres: [{ id: 'g-mystery', name: 'Mystery' }],
}

// A fake backend: GETs return the fixtures above; POST and PUT return `saveResponse`.
function stubBackend(saveResponse: () => Response) {
  const fetchMock = vi.fn(async (path: string, init?: RequestInit) => {
    if (init?.method === 'POST' || init?.method === 'PUT') return saveResponse()
    if (path === '/api/genres') return Response.json(genres)
    if (path === '/api/movies/id-1') return Response.json(charade)
    return new Response(null, { status: 404 })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function renderAt(path: string) {
  renderWithQueryClient(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/movies/new" element={<MovieFormPage />} />
        <Route path="/movies/:id/edit" element={<MovieFormPage />} />
        <Route path="/movies/:id" element={<p>Detail page</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

function sentBody(fetchMock: ReturnType<typeof stubBackend>) {
  const call = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST' || init?.method === 'PUT')!
  return { method: call[1]!.method, path: call[0], body: JSON.parse(call[1]!.body as string) }
}

function submit() {
  // fireEvent.submit skips the browser's own checks (required, min…), so we test what the page sends.
  fireEvent.submit(screen.getByRole('button', { name: 'Save' }).closest('form')!)
}

test('edit form starts with the movie and sends every field back with PUT', async () => {
  const fetchMock = stubBackend(() => Response.json(charade))
  renderAt('/movies/id-1/edit')

  const title = await screen.findByLabelText('Title')
  expect((title as HTMLInputElement).value).toBe('Charade')
  expect((screen.getByLabelText('Mystery') as HTMLInputElement).checked).toBe(true)
  expect((screen.getByLabelText('Horror') as HTMLInputElement).checked).toBe(false)

  fireEvent.change(title, { target: { value: '  Charade (restored)  ' } })
  fireEvent.click(screen.getByLabelText('Comedy'))
  submit()

  expect(await screen.findByText('Detail page')).toBeTruthy()
  expect(sentBody(fetchMock)).toEqual({
    method: 'PUT',
    path: '/api/movies/id-1',
    body: {
      title: 'Charade (restored)',
      releaseYear: 1963,
      runtimeMinutes: 113,
      description: 'A romantic comedy mystery film.',
      descriptionSourceUrl: 'https://en.wikipedia.org/wiki/Charade_(1963_film)',
      genreIds: ['g-comedy', 'g-mystery'],
    },
  })
})

test('create form sends empty optional fields as null with POST', async () => {
  const fetchMock = stubBackend(() => Response.json({ ...charade, id: 'new-id' }, { status: 201 }))
  renderAt('/movies/new')

  fireEvent.change(await screen.findByLabelText('Title'), { target: { value: 'Metropolis' } })
  fireEvent.change(screen.getByLabelText('Release year'), { target: { value: '1927' } })
  fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'A city of the future.' } })
  submit()

  expect(await screen.findByText('Detail page')).toBeTruthy()
  expect(sentBody(fetchMock)).toEqual({
    method: 'POST',
    path: '/api/movies',
    body: {
      title: 'Metropolis',
      releaseYear: 1927,
      runtimeMinutes: null,
      description: 'A city of the future.',
      descriptionSourceUrl: null,
      genreIds: [],
    },
  })
})

test("shows the server's field errors next to their fields", async () => {
  stubBackend(() =>
    Response.json(
      { status: 400, detail: 'Invalid request content.', errors: { title: 'must not be blank' } },
      { status: 400, headers: { 'Content-Type': 'application/problem+json' } },
    ),
  )
  renderAt('/movies/new')
  await screen.findByLabelText('Title')

  submit()

  expect((await screen.findByRole('alert')).textContent).toBe('Please fix the fields marked below.')
  const title = screen.getByLabelText('Title')
  expect(title.getAttribute('aria-invalid')).toBe('true')
  expect(document.activeElement).toBe(title)
  expect(document.getElementById(title.getAttribute('aria-describedby')!)!.textContent).toBe('must not be blank')
})

test("shows the server's message for a duplicate", async () => {
  stubBackend(() =>
    Response.json(
      { status: 409, detail: 'A movie with this title and year already exists' },
      { status: 409, headers: { 'Content-Type': 'application/problem+json' } },
    ),
  )
  renderAt('/movies/id-1/edit')
  await screen.findByLabelText('Title')

  submit()

  const alert = await screen.findByRole('alert')
  expect(alert.textContent).toBe('A movie with this title and year already exists')
  expect(document.activeElement).toBe(alert)
})

test('editing an unknown movie shows "Movie not found"', async () => {
  stubBackend(() => Response.json({}))
  renderAt('/movies/unknown/edit')

  expect(await screen.findByRole('heading', { name: 'Movie not found' })).toBeTruthy()
})
