import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Film, Pencil, Trash2 } from 'lucide-react'
import { useRef } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { Skeleton } from '@/components/ui/skeleton'
import { ApiError, deleteMovie, getJson, type MovieDetails } from '@/api'
import GenreBadges from '@/components/GenreBadges'
import NotFoundPage from './NotFoundPage'

function MovieDetailPage() {
  // The route is /movies/:id, so `id` is always there; encode it so odd input can't change the API path.
  const { id = '' } = useParams()
  const movie = useQuery({
    queryKey: ['movies', id],
    queryFn: ({ signal }) => getJson<MovieDetails>(`/api/movies/${encodeURIComponent(id)}`, signal),
  })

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

      {movie.status === 'pending' && (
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
        <GenreBadges genres={movie.genres} className="mt-3" />
        <div className="mt-6 flex gap-3">
          <Link to={`/movies/${movie.id}/edit`} className={buttonVariants({ variant: 'outline' })}>
            <Pencil aria-hidden="true" />
            Edit
          </Link>
          <DeleteMovieButton movie={movie} />
        </div>
        <p className="mt-6 leading-relaxed">{movie.description}</p>
        {/* Only text adapted from Wikipedia needs (and gets) the CC BY-SA credit. */}
        {movie.descriptionSourceUrl && (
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
        )}
      </div>
    </article>
  )
}

// Deleting can't be undone, so it asks first. The native <dialog> with showModal() is a real modal:
// it traps keyboard focus, closes on Escape, dims the page, and returns focus to the Delete button afterwards.
function DeleteMovieButton({ movie }: { movie: MovieDetails }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const remove = useMutation({
    mutationFn: () => deleteMovie(movie.id),
    onSuccess: () => {
      navigate('/')
      // Forget the deleted movie, and reload the list (exact: only ['movies'], not the movie we just removed).
      queryClient.removeQueries({ queryKey: ['movies', movie.id] })
      void queryClient.invalidateQueries({ queryKey: ['movies'], exact: true })
    },
  })

  return (
    <>
      <Button variant="destructive" onClick={() => dialog.current?.showModal()}>
        <Trash2 aria-hidden="true" />
        Delete
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby="delete-dialog-title"
        className="m-auto w-full max-w-sm rounded-xl border bg-background p-6 text-foreground shadow-lg backdrop:bg-black/50"
      >
        <h2 id="delete-dialog-title" className="text-lg font-semibold">
          Delete “{movie.title}”?
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">This can't be undone.</p>
        {remove.isError && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            Couldn't delete the movie. Please try again.
          </p>
        )}
        <div className="mt-6 flex justify-end gap-3">
          {/* autoFocus: the safe choice gets the focus, so pressing Enter by reflex doesn't delete. */}
          <Button variant="outline" autoFocus onClick={() => dialog.current?.close()}>
            Cancel
          </Button>
          <Button variant="destructive" disabled={remove.isPending} onClick={() => remove.mutate()}>
            {remove.isPending ? 'Deleting…' : 'Delete'}
          </Button>
        </div>
      </dialog>
    </>
  )
}

export default MovieDetailPage
