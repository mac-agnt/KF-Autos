import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatCardProps {
  label: string
  value: number | string
  icon: LucideIcon
  iconColor?: string
  iconBg?: string
  delta?: { value: string; positive: boolean }
  className?: string
}

export default function StatCard({
  label,
  value,
  icon: Icon,
  iconColor = 'text-primary',
  iconBg = 'bg-primary/10',
  delta,
  className,
}: StatCardProps) {
  return (
    <div className={cn('glass-surface p-4', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground font-medium tracking-wide uppercase">
            {label}
          </p>
          <p className="text-3xl font-semibold text-foreground mt-1.5 leading-none tabular-nums">
            {value}
          </p>
          {delta ? (
            <p
              className={cn(
                'text-xs font-medium mt-1.5',
                delta.positive ? 'text-green-400' : 'text-red-400',
              )}
            >
              {delta.positive ? '+' : ''}{delta.value}
            </p>
          ) : null}
        </div>
        <div
          className={cn(
            'w-9 h-9 rounded-xl flex items-center justify-center shrink-0',
            iconBg,
          )}
        >
          <Icon className={cn('w-4 h-4', iconColor)} />
        </div>
      </div>
    </div>
  )
}
