import { afterEach, expect, test, vi } from 'vitest'
import { ApiError, deleteMovie, getJson, sendJson } from './api'

afterEach(() => vi.unstubAllGlobals())

test('returns the parsed JSON body on success', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json([{ title: 'Nosferatu' }])))

  await expect(getJson('/api/movies', new AbortController().signal)).resolves.toEqual([{ title: 'Nosferatu' }])
})

test('throws an ApiError carrying the status for non-2xx responses', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ title: 'Not Found' }, { status: 404 })))

  await expect(getJson('/api/movies/x', new AbortController().signal)).rejects.toEqual(new ApiError(404))
  await expect(getJson('/api/movies/x', new AbortController().signal)).rejects.toHaveProperty('status', 404)
})

test('sendJson sends the body as JSON and returns the parsed response', async () => {
  const fetchMock = vi.fn().mockResolvedValue(Response.json({ id: 'new-id' }, { status: 201 }))
  vi.stubGlobal('fetch', fetchMock)

  await expect(sendJson('POST', '/api/movies', { title: 'Metropolis' })).resolves.toEqual({ id: 'new-id' })

  const [path, init] = fetchMock.mock.calls[0]
  expect(path).toBe('/api/movies')
  expect(init.method).toBe('POST')
  expect(init.headers['Content-Type']).toBe('application/json')
  expect(init.body).toBe('{"title":"Metropolis"}')
})

test('a Problem Details response puts the detail and field errors on the ApiError', async () => {
  const problem = { status: 400, detail: 'Invalid request content.', errors: { title: 'must not be blank' } }
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(
      Response.json(problem, { status: 400, headers: { 'Content-Type': 'application/problem+json' } }),
    ),
  )

  const error = await sendJson('PUT', '/api/movies/x', {}).catch((e: unknown) => e)

  expect(error).toBeInstanceOf(ApiError)
  expect(error).toMatchObject({ status: 400, detail: 'Invalid request content.', fieldErrors: { title: 'must not be blank' } })
})

test('a non-JSON error page still becomes an ApiError', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<html>Bad Gateway</html>', { status: 502 })))

  await expect(deleteMovie('x')).rejects.toMatchObject({ status: 502, fieldErrors: {} })
})

test('deleteMovie sends DELETE and resolves on 204', async () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
  vi.stubGlobal('fetch', fetchMock)

  await expect(deleteMovie('id-1')).resolves.toBeUndefined()
  expect(fetchMock.mock.calls[0][0]).toBe('/api/movies/id-1')
  expect(fetchMock.mock.calls[0][1].method).toBe('DELETE')
})
