'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { calculateMonthlyPayment } from '@/lib/finance'
import { formatEUR } from '@/lib/format'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'

interface FinanceMiniCalcProps {
  price: number
}

export default function FinanceMiniCalc({ price }: FinanceMiniCalcProps) {
  const [deposit, setDeposit] = useState(Math.round(price * 0.1))
  const [termMonths, setTermMonths] = useState(48)
  const [apr, setApr] = useState(5.9)

  const monthly = useMemo(() => {
    const safeDeposit = Math.min(Math.max(deposit || 0, 0), price - 500)
    return calculateMonthlyPayment({
      price,
      deposit: safeDeposit,
      termMonths,
      apr,
    })
  }, [apr, deposit, price, termMonths])

  return (
    <div className="rounded-2xl border border-border bg-card/70 p-5 md:p-6">
      <div className="flex items-end justify-between gap-4 mb-4">
        <div>
          <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-foreground">Finance estimate</h2>
          <p className="text-sm text-muted-foreground">Quick monthly check before you enquire.</p>
        </div>
        <p className="text-2xl font-semibold text-foreground">{formatEUR(monthly)}/mo</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <Label htmlFor="vdp-deposit">Deposit (EUR)</Label>
          <Input
            id="vdp-deposit"
            type="number"
            min={0}
            max={price}
            value={deposit}
            onChange={(event) => setDeposit(parseInt(event.target.value || '0', 10))}
          />
        </div>
        <div>
          <Label htmlFor="vdp-term">Term</Label>
          <select
            id="vdp-term"
            value={termMonths}
            onChange={(event) => setTermMonths(parseInt(event.target.value, 10))}
            className="mt-1 flex h-11 w-full rounded-lg border border-border bg-secondary/50 px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value={36}>36 months</option>
            <option value={48}>48 months</option>
            <option value={60}>60 months</option>
          </select>
        </div>
        <div>
          <Label htmlFor="vdp-apr">APR (%)</Label>
          <Input
            id="vdp-apr"
            type="number"
            min={0}
            step={0.1}
            value={apr}
            onChange={(event) => setApr(parseFloat(event.target.value || '0'))}
          />
        </div>
      </div>

      <p className="mt-3 text-xs text-muted-foreground">Estimate only. Subject to approval.</p>

      <div className="mt-4 flex flex-col sm:flex-row gap-2.5">
        <Button asChild>
          <Link href={`/finance-calculator?price=${price}`}>Get a finance quote</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/sell-your-car">Value your trade</Link>
        </Button>
      </div>
    </div>
  )
}
