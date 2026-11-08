import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import App from './App'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('shows UP when the backend is healthy', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ status: 'UP' })))

  render(<App />)

  expect(await screen.findByText('Backend: UP')).toBeTruthy()
})

test('shows DOWN when the backend reports DOWN', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ status: 'DOWN' }, { status: 503 })))

  render(<App />)

  expect(await screen.findByText('Backend: DOWN')).toBeTruthy()
})

test('shows DOWN when the backend is unreachable', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

  render(<App />)

  expect(await screen.findByText('Backend: DOWN')).toBeTruthy()
})
