import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'
import { useEffect, useRef, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ApiError, getJson, sendJson, type Genre, type MovieDetails, type MovieRequest } from '@/api'
import NotFoundPage from './NotFoundPage'

// Read once when the app loads; rendering should give the same result every time (a "pure" render).
// The server checks the year again anyway, so a page left open over New Year's Eve does no harm.
const NEXT_YEAR = new Date().getFullYear() + 1

// One page for both /movies/new (no id) and /movies/:id/edit.
function MovieFormPage() {
  const { id } = useParams()
  const isEdit = id !== undefined

  const genres = useQuery({
    queryKey: ['genres'],
    queryFn: ({ signal }) => getJson<Genre[]>('/api/genres', signal),
  })
  const movie = useQuery({
    queryKey: ['movies', id],
    queryFn: ({ signal }) => getJson<MovieDetails>(`/api/movies/${encodeURIComponent(id ?? '')}`, signal),
    enabled: isEdit, // creating a movie has nothing to load
  })

  if (movie.error instanceof ApiError && [400, 404].includes(movie.error.status)) {
    return <NotFoundPage title="Movie not found" />
  }

  const backTo = isEdit ? `/movies/${id}` : '/'
  let content: ReactNode
  if (genres.isError || movie.isError) {
    content = (
      <p role="alert" className="text-muted-foreground">
        Couldn't load the form. Please try again in a moment.
      </p>
    )
  } else if (genres.isPending || (isEdit && movie.isPending)) {
    content = <p className="text-muted-foreground" aria-busy="true">Loading…</p>
  } else {
    // Only rendered once the data is there, so the fields can start with the movie's current values.
    content = <MovieForm movie={movie.data} genres={genres.data} backTo={backTo} />
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <title>{`${isEdit ? 'Edit movie' : 'Add movie'} · AdemFlix`}</title>
      <Link to={backTo} className="mb-8 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" />
        {isEdit ? 'Back to movie' : 'All movies'}
      </Link>
      <h1 className="mb-8 text-3xl font-semibold tracking-tight">{isEdit ? 'Edit movie' : 'Add movie'}</h1>
      {content}
    </main>
  )
}

type MovieFormProps = {
  movie?: MovieDetails
  genres: Genre[]
  backTo: string
}

function MovieForm({ movie, genres, backTo }: MovieFormProps) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const save = useMutation({
    mutationFn: (request: MovieRequest) =>
      movie
        ? sendJson<MovieDetails>('PUT', `/api/movies/${encodeURIComponent(movie.id)}`, request)
        : sendJson<MovieDetails>('POST', '/api/movies', request),
    onSuccess: (saved) => {
      // The server answered with the saved movie, so the detail page can show it right away.
      queryClient.setQueryData(['movies', saved.id], saved)
      // Everything else under 'movies' (the list) is now out of date and reloads when shown.
      void queryClient.invalidateQueries({ queryKey: ['movies'] })
      navigate(`/movies/${saved.id}`)
    },
  })

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Stop the browser's own form submission (a page load); we send JSON with fetch instead.
    event.preventDefault()
    save.mutate(toRequest(new FormData(event.currentTarget)))
  }

  // After a failed save, move focus to the first field marked invalid, or else to the message at the top.
  // Otherwise someone at the Save button may never see an error that appeared further up the page.
  const form = useRef<HTMLFormElement>(null)
  useEffect(() => {
    if (save.error) {
      const target =
        form.current?.querySelector<HTMLElement>('[aria-invalid="true"]') ??
        form.current?.querySelector<HTMLElement>('[role="alert"]')
      target?.focus()
    }
  }, [save.error])

  const error = save.error instanceof ApiError ? save.error : null
  const fieldErrors = error?.fieldErrors ?? {}
  const hasFieldErrors = Object.keys(fieldErrors).length > 0

  // The HTML attributes (required, min, maxLength…) give instant hints in the browser.
  // The server checks the same rules again, and its answer is the one that counts.
  return (
    <form ref={form} onSubmit={handleSubmit} className="space-y-6">
      {/* role="alert" makes screen readers announce the message as soon as it appears. */}
      {save.isError && (
        <p role="alert" tabIndex={-1} className="rounded-md border border-destructive/50 p-3 text-sm text-destructive outline-none">
          {hasFieldErrors
            ? 'Please fix the fields marked below.'
            : (error?.detail ?? "Couldn't save the movie. Please try again.")}
        </p>
      )}

      <Field name="title" label="Title" error={fieldErrors.title}>
        <Input name="title" defaultValue={movie?.title} required maxLength={200} {...fieldProps('title', fieldErrors.title)} />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field name="releaseYear" label="Release year" error={fieldErrors.releaseYear}>
          <Input
            name="releaseYear"
            type="number"
            defaultValue={movie?.releaseYear}
            required
            min={1888}
            max={NEXT_YEAR}
            {...fieldProps('releaseYear', fieldErrors.releaseYear)}
          />
        </Field>
        <Field name="runtimeMinutes" label="Runtime in minutes (optional)" error={fieldErrors.runtimeMinutes}>
          <Input
            name="runtimeMinutes"
            type="number"
            defaultValue={movie?.runtimeMinutes ?? ''}
            min={1}
            max={999}
            {...fieldProps('runtimeMinutes', fieldErrors.runtimeMinutes)}
          />
        </Field>
      </div>

      <Field name="description" label="Description" error={fieldErrors.description}>
        <Textarea
          name="description"
          defaultValue={movie?.description}
          required
          maxLength={5000}
          rows={6}
          {...fieldProps('description', fieldErrors.description)}
        />
      </Field>

      <Field
        name="descriptionSourceUrl"
        label="Wikipedia source (optional)"
        hint="If the description is adapted from English Wikipedia, paste the article's address. It's needed for the license credit."
        error={fieldErrors.descriptionSourceUrl}
      >
        <Input
          name="descriptionSourceUrl"
          type="url"
          defaultValue={movie?.descriptionSourceUrl ?? ''}
          placeholder="https://en.wikipedia.org/wiki/…"
          pattern="https://en\.wikipedia\.org/wiki/\S+"
          maxLength={500}
          {...fieldProps('descriptionSourceUrl', fieldErrors.descriptionSourceUrl, true)}
        />
      </Field>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">Genres</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {genres.map((genre) => (
            <label key={genre.id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="genreIds"
                value={genre.id}
                defaultChecked={movie?.genres.some((g) => g.id === genre.id)}
                className="size-4 accent-primary"
              />
              {genre.name}
            </label>
          ))}
        </div>
        {fieldErrors.genreIds && <p className="mt-2 text-sm text-destructive">{fieldErrors.genreIds}</p>}
      </fieldset>

      <div className="flex gap-3">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? 'Saving…' : 'Save'}
        </Button>
        <Link to={backTo} className={buttonVariants({ variant: 'outline' })}>
          Cancel
        </Link>
      </div>
    </form>
  )
}

// Label, input, hint and error for one field. The ids link them for screen readers.
function Field({ name, label, hint, error, children }: { name: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <label htmlFor={name} className="block text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && (
        <p id={`${name}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${name}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

// The attributes that connect an input to its Field: id for the label, error state, and what to read out.
function fieldProps(name: string, error: string | undefined, hasHint = false) {
  const describedBy = [hasHint && `${name}-hint`, error && `${name}-error`].filter(Boolean)
  return {
    id: name,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy.length > 0 ? describedBy.join(' ') : undefined,
  }
}

// Reads the form into the JSON the API expects. Empty optional fields become null, not "".
function toRequest(form: FormData): MovieRequest {
  const text = (name: string) => String(form.get(name) ?? '').trim()
  return {
    title: text('title'),
    releaseYear: Number(text('releaseYear')),
    runtimeMinutes: text('runtimeMinutes') ? Number(text('runtimeMinutes')) : null,
    description: text('description'),
    descriptionSourceUrl: text('descriptionSourceUrl') || null,
    genreIds: form.getAll('genreIds').map(String),
  }
}

export default MovieFormPage
