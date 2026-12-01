import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router'
import { ApiError } from './api'
import './index.css'
import MovieDetailPage from './pages/MovieDetailPage.tsx'
import MovieFormPage from './pages/MovieFormPage.tsx'
import MovieListPage from './pages/MovieListPage.tsx'
import NotFoundPage from './pages/NotFoundPage.tsx'

// One cache for the whole app. A failed request is retried (network hiccups, a restarting backend),
// but not a 4xx: asking again for a movie that doesn't exist gives the same answer.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => !(error instanceof ApiError && error.status < 500) && failureCount < 3,
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MovieListPage />} />
          <Route path="/movies/new" element={<MovieFormPage />} />
          <Route path="/movies/:id" element={<MovieDetailPage />} />
          <Route path="/movies/:id/edit" element={<MovieFormPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
