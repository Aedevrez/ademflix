import { Link } from 'react-router'

// Used for unknown URLs and for movies that don't exist, so both look the same.
function NotFoundPage({ title = 'Page not found' }: { title?: string }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 text-center">
      <title>{`${title} · AdemFlix`}</title>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-2 text-muted-foreground">There's nothing at this address.</p>
      <Link to="/" className="mt-6 inline-block underline underline-offset-4">
        Back to all movies
      </Link>
    </main>
  )
}

export default NotFoundPage
