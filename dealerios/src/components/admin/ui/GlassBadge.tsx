import { cn } from '@/lib/utils'

type BadgeVariant = 'info' | 'success' | 'warning' | 'danger' | 'neutral' | 'accent'

const variantStyles: Record<BadgeVariant, string> = {
  info: 'border-blue-400/25 bg-blue-500/10 text-blue-400',
  success: 'border-emerald-400/25 bg-emerald-500/10 text-emerald-400',
  warning: 'border-amber-400/25 bg-amber-500/10 text-amber-400',
  danger: 'border-red-400/25 bg-red-500/10 text-red-400',
  neutral: 'border-white/[0.08] bg-white/[0.04] text-muted-foreground',
  accent: 'border-primary/25 bg-primary/10 text-primary',
}

interface GlassBadgeProps {
  children: React.ReactNode
  variant?: BadgeVariant
  className?: string
}

export default function GlassBadge({
  children,
  variant = 'neutral',
  className,
}: GlassBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-medium leading-none',
        variantStyles[variant],
        className,
      )}
    >
      {children}
    </span>
  )
}
