'use client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export type TradeInCondition = 'excellent' | 'good' | 'fair'

interface StepOneBasicsProps {
  registration: string
  mileage: string
  condition: TradeInCondition
  onRegistrationChange: (value: string) => void
  onMileageChange: (value: string) => void
  onConditionChange: (value: TradeInCondition) => void
}

export default function StepOneBasics({
  registration,
  mileage,
  condition,
  onRegistrationChange,
  onMileageChange,
  onConditionChange,
}: StepOneBasicsProps) {
  return (
    <div className="rounded-2xl border border-border bg-card/70 p-5 md:p-6 space-y-4">
      <div>
        <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground mb-1">Step 1 of 2</p>
        <h2 className="text-xl font-semibold text-foreground">Your car basics</h2>
      </div>

      <div className="space-y-3">
        <div>
          <Label htmlFor="tradein-reg">Registration</Label>
          <Input
            id="tradein-reg"
            value={registration}
            onChange={(event) => onRegistrationChange(event.target.value.toUpperCase())}
            placeholder="221-D-12345"
            className="mt-1 h-12 text-base"
          />
        </div>
        <div>
          <Label htmlFor="tradein-mileage">Mileage (km)</Label>
          <Input
            id="tradein-mileage"
            type="number"
            value={mileage}
            onChange={(event) => onMileageChange(event.target.value)}
            placeholder="65000"
            className="mt-1 h-12 text-base"
            min={0}
          />
        </div>

        <div>
          <Label>Condition</Label>
          <div className="mt-1 grid grid-cols-3 gap-2">
            {[
              { value: 'excellent', label: 'Excellent' },
              { value: 'good', label: 'Good' },
              { value: 'fair', label: 'Fair' },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => onConditionChange(item.value as TradeInCondition)}
                className={`h-11 rounded-lg border text-sm font-medium transition-colors ${
                  condition === item.value
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border text-muted-foreground hover:text-foreground'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
