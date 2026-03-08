interface FactItem {
  label: string
  value: string
}

interface KeyFactsGridProps {
  facts: FactItem[]
}

export default function KeyFactsGrid({ facts }: KeyFactsGridProps) {
  if (facts.length === 0) return null

  return (
    <div className="grid grid-cols-2 gap-2">
      {facts.slice(0, 8).map((fact) => (
        <div key={fact.label} className="rounded-lg border border-border bg-background/50 px-3 py-2.5">
          <p className="text-[11px] uppercase tracking-[0.08em] text-muted-foreground">{fact.label}</p>
          <p className="text-sm font-semibold text-foreground mt-0.5">{fact.value}</p>
        </div>
      ))}
    </div>
  )
}
