import { formatEUR } from '@/lib/format'

interface RangePreviewProps {
  low: number
  high: number
}

export default function RangePreview({ low, high }: RangePreviewProps) {
  return (
    <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5 md:p-6">
      <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground mb-1">Instant ballpark range</p>
      <p className="text-2xl md:text-3xl font-semibold text-foreground">
        {formatEUR(low)} - {formatEUR(high)}
      </p>
      <p className="text-xs text-muted-foreground mt-2">
        Ballpark estimate only. Final offer after inspection/photos.
      </p>
    </div>
  )
}
