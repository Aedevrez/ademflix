import { cva } from "class-variance-authority"

// Lives in its own file because React Fast Refresh wants component files to export only components.
// Trimmed from shadcn/ui: only the variants AdemFlix uses, and no `asChild` (it needs a Radix package).
// Pressing shrinks it slightly, like the movie cards, so a tap feels instant (not with reduced motion).
// To style a <Link> as a button, use `className={buttonVariants({ variant: "outline" })}`.
export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition duration-100 ease-out active:scale-[0.97] motion-reduce:transform-none outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 h-9 px-4 py-2 has-[>svg]:px-3",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
        destructive:
          "bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:bg-destructive/60 dark:focus-visible:ring-destructive/40",
        outline:
          "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
      },
    },
    defaultVariants: { variant: "default" },
  }
)
