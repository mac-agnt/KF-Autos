import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2.5 py-1 text-[0.6875rem] font-medium uppercase tracking-wide transition-all duration-200",
  {
    variants: {
      variant: {
        default:
          "border-primary/20 bg-primary/8 text-primary",
        secondary:
          "border-border bg-secondary/80 text-secondary-foreground",
        destructive:
          "border-destructive/20 bg-destructive/8 text-destructive",
        success:
          "border-success/20 bg-success/8 text-success",
        outline: 
          "border-border/50 text-muted-foreground bg-transparent",
        featured:
          "border-primary/20 bg-primary/8 text-primary",
        sale:
          "border-destructive/30 bg-destructive/10 text-destructive",
        new:
          "border-success/30 bg-success/10 text-success",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
