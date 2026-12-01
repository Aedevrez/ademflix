import { cn } from "cn"

// shadcn/ui's Badge in its "secondary" look, the only one we use, so it needs no variants.
function Badge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="badge"
      className={cn(
        "inline-flex w-fit shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-md border border-transparent bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground",
        className
      )}
      {...props}
    />
  )
}

export { Badge }
