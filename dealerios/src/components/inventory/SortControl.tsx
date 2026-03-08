'use client'

export type SortOption = 'PRICE_ASC' | 'PRICE_DESC' | 'NEWEST' | 'MILEAGE_ASC'

interface SortControlProps {
  value: SortOption
  onChange: (value: SortOption) => void
}

const sortOptions: Array<{ value: SortOption; label: string }> = [
  { value: 'NEWEST', label: 'Newest' },
  { value: 'PRICE_ASC', label: 'Price: low to high' },
  { value: 'PRICE_DESC', label: 'Price: high to low' },
  { value: 'MILEAGE_ASC', label: 'Mileage: low to high' },
]

export default function SortControl({ value, onChange }: SortControlProps) {
  return (
    <label className="inline-flex items-center gap-2 text-sm text-muted-foreground">
      Sort
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as SortOption)}
        className="h-10 rounded-lg border border-border bg-card/60 px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
      >
        {sortOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}
