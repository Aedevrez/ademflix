import { cn } from 'cn'
import { Badge } from '@/components/ui/badge'
import type { Genre } from '@/api'

// A movie's genres as small badges; used on the list and the detail page. Nothing at all when there are none.
function GenreBadges({ genres, className }: { genres: Genre[]; className?: string }) {
  if (genres.length === 0) return null
  return (
    <ul className={cn('flex flex-wrap gap-1.5', className)} aria-label="Genres">
      {genres.map((genre) => (
        <li key={genre.id}>
          <Badge>{genre.name}</Badge>
        </li>
      ))}
    </ul>
  )
}

export default GenreBadges
