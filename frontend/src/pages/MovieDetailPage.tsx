import { ArrowLeft, Film } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { Skeleton } from '@/components/ui/skeleton'
import { ApiError, type MovieDetails } from '@/api'
import { useApi } from '@/useApi'
import NotFoundPage from './NotFoundPage'

function MovieDetailPage() {
  // The route is /movies/:id, so `id` is always there; encode it so odd input can't change the API path.
  const { id = '' } = useParams()
  const movie = useApi<MovieDetails>(`/api/movies/${encodeURIComponent(id)}`)

  // 404 = no such movie, 400 = not even a valid id. Either way, there's nothing to show.
  if (movie.status === 'error' && movie.error instanceof ApiError && [400, 404].includes(movie.error.status)) {
    return <NotFoundPage title="Movie not found" />
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <Link
        to="/"
        className="mb-8 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        All movies
      </Link>

      {movie.status === 'loading' && (
        <div className="flex flex-col gap-8 sm:flex-row motion-reduce:*:animate-none" aria-busy="true" aria-label="Loading movie">
          <Skeleton className="aspect-[2/3] w-48 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      )}

      {movie.status === 'error' && (
        <p role="alert" className="text-muted-foreground">
          Couldn't load this movie. Please try again in a moment.
        </p>
      )}

      {movie.status === 'success' && <MovieInfo movie={movie.data} />}
    </main>
  )
}

function MovieInfo({ movie }: { movie: MovieDetails }) {
  const facts = [movie.releaseYear, movie.runtimeMinutes && `${movie.runtimeMinutes} min`].filter(Boolean)

  return (
    <article className="flex flex-col gap-8 sm:flex-row">
      {/* React 19 moves <title> into the page's <head>, so the browser tab shows the movie. */}
      <title>{`${movie.title} · AdemFlix`}</title>

      <div className="flex aspect-[2/3] w-48 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted">
        {movie.posterUrl ? (
          <img src={movie.posterUrl} alt={`Poster of ${movie.title}`} className="size-full object-cover" />
        ) : (
          <Film className="size-12 text-muted-foreground" aria-hidden="true" />
        )}
      </div>

      <div className="max-w-prose">
        <h1 className="text-3xl font-semibold tracking-tight">{movie.title}</h1>
        <p className="mt-1 text-muted-foreground">{facts.join(' · ')}</p>
        <p className="mt-6 leading-relaxed">{movie.description}</p>
        <p className="mt-6 text-xs text-muted-foreground">
          Description adapted from{' '}
          <a href={movie.descriptionSourceUrl} className="underline underline-offset-2 hover:text-foreground">
            Wikipedia
          </a>
          , licensed under{' '}
          <a
            href="https://creativecommons.org/licenses/by-sa/4.0/"
            className="underline underline-offset-2 hover:text-foreground"
          >
            CC BY-SA 4.0
          </a>
          .
        </p>
      </div>
    </article>
  )
}

export default MovieDetailPage
