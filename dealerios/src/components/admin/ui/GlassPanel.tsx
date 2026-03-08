import { cn } from '@/lib/utils'

type PaddingSize = 'compact' | 'normal' | 'spacious'

const paddingMap: Record<PaddingSize, string> = {
  compact: 'p-3 md:p-4',
  normal: 'p-4 md:p-5',
  spacious: 'p-5 md:p-6',
}

interface GlassPanelProps {
  children: React.ReactNode
  padding?: PaddingSize
  raised?: boolean
  className?: string
}

export default function GlassPanel({
  children,
  padding = 'normal',
  raised = false,
  className,
}: GlassPanelProps) {
  return (
    <div
      className={cn(
        raised ? 'glass-surface-raised' : 'glass-surface',
        paddingMap[padding],
        className,
      )}
    >
      {children}
    </div>
  )
}
