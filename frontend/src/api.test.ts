import { afterEach, expect, test, vi } from 'vitest'
import { ApiError, getJson } from './api'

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
