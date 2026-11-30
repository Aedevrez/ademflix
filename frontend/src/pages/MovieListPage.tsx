import { Film } from 'lucide-react'
import { Link } from 'react-router'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import type { MovieSummary } from '@/api'
import { useApi } from '@/useApi'

// Same grid for the real list and the loading placeholders, so nothing jumps when data arrives.
const GRID = 'grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'

function MovieListPage() {
  const movies = useApi<MovieSummary[]>('/api/movies')

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-8 text-4xl font-bold tracking-tight">AdemFlix</h1>

      {movies.status === 'loading' && (
        <div className={GRID} aria-busy="true" aria-label="Loading movies">
          {Array.from({ length: 10 }, (_, i) => (
            <Skeleton key={i} className="aspect-[2/3] rounded-xl motion-reduce:animate-none" />
          ))}
        </div>
      )}

      {movies.status === 'error' && (
        <p role="alert" className="text-muted-foreground">
          Couldn't load the movies. Please try again in a moment.
        </p>
      )}

      {movies.status === 'success' && movies.data.length === 0 && (
        <p className="text-muted-foreground">No movies yet.</p>
      )}

      {movies.status === 'success' && movies.data.length > 0 && (
        <ul className={GRID}>
          {movies.data.map((movie) => (
            <li key={movie.id}>
              <MovieCard movie={movie} />
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

function MovieCard({ movie }: { movie: MovieSummary }) {
  return (
    <Link to={`/movies/${movie.id}`} className="group block h-full rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
      {/* Shrinks slightly while pressed, so a tap feels instant; skipped when the OS asks for reduced motion. */}
      <Card className="h-full gap-0 overflow-hidden py-0 transition duration-100 ease-out group-hover:shadow-md group-active:scale-[0.98] motion-reduce:transform-none">
        <div className="flex aspect-[2/3] items-center justify-center bg-muted">
          {movie.posterUrl ? (
            <img src={movie.posterUrl} alt="" className="size-full object-cover" />
          ) : (
            <Film className="size-10 text-muted-foreground" aria-hidden="true" />
          )}
        </div>
        <div className="p-3">
          <h2 className="line-clamp-2 font-medium leading-snug">{movie.title}</h2>
          <p className="text-sm text-muted-foreground">{movie.releaseYear}</p>
        </div>
      </Card>
    </Link>
  )
}

export default MovieListPage
