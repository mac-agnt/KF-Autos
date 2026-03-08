'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'

interface BookingNextStepProps {
  leadId: string
  registration: string
}

export default function BookingNextStep({ leadId, registration }: BookingNextStepProps) {
  const [date, setDate] = useState('')
  const [window, setWindow] = useState<'am' | 'pm' | 'evening'>('am')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  async function saveBookingPreference() {
    if (!date) return
    setSaving(true)
    try {
      await fetch('/api/tradein-leads/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId, bookingPreference: { date, window } }),
      })
      setSaved(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-card/70 p-5 md:p-6 mt-4">
      <h3 className="text-lg font-semibold text-foreground">Book a follow-up</h3>
      <p className="text-sm text-muted-foreground mt-1">Choose a preferred slot and we&apos;ll text to confirm.</p>

      <div className="mt-3 grid sm:grid-cols-2 gap-3">
        <div>
          <label className="text-sm text-foreground">Preferred date</label>
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="mt-1 h-11 w-full rounded-lg border border-border bg-secondary/50 px-3 text-sm text-foreground"
          />
        </div>
        <div>
          <label className="text-sm text-foreground">Time window</label>
          <div className="mt-1 grid grid-cols-3 gap-2">
            {[
              { value: 'am', label: 'AM' },
              { value: 'pm', label: 'PM' },
              { value: 'evening', label: 'Evening' },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setWindow(item.value as 'am' | 'pm' | 'evening')}
                className={`h-10 rounded-lg border text-xs font-medium ${
                  window === item.value
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border text-muted-foreground'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4">
        <Button onClick={saveBookingPreference} disabled={!date || saving}>
          {saving ? 'Saving...' : saved ? 'Saved' : 'Save preference'}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground mt-2">Lead: {registration}</p>
    </div>
  )
}
