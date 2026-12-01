import type { VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { buttonVariants } from "./button-variants"

function Button({
  className,
  variant,
  type = "button",
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants>) {
  // type="button" by default: a plain <button> inside a form would otherwise submit it.
  return <button data-slot="button" type={type} className={cn(buttonVariants({ variant, className }))} {...props} />
}

export { Button }
