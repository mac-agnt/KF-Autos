'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { Calculator, TrendingUp, AlertCircle, CheckCircle2, Phone, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { calculateFinance, FINANCE_TERM_OPTIONS, DEFAULT_APR, MIN_APR, MAX_APR } from '@/lib/finance'
import { formatEUR } from '@/lib/format'
import { dealerProfile } from '@/data/dealer'
import Link from 'next/link'

export default function FinanceCalculatorPage() {
  const searchParams = useSearchParams()
  const priceParam = searchParams.get('price')
  
  const [vehiclePrice, setVehiclePrice] = useState(priceParam ? parseInt(priceParam) : 25000)
  const [deposit, setDeposit] = useState(Math.round(vehiclePrice * 0.1))
  const [termMonths, setTermMonths] = useState(48)
  const [apr, setApr] = useState(DEFAULT_APR)
  
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [contactMethod, setContactMethod] = useState('phone')
  const [message, setMessage] = useState('')
  
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState('')
  
  const calculation = calculateFinance(vehiclePrice, deposit, termMonths, apr)
  
  useEffect(() => {
    setDeposit(Math.round(vehiclePrice * 0.1))
  }, [vehiclePrice])
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)
    
    try {
      const response = await fetch('/api/leads/finance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name, email, phone, contactMethod, message,
          calculation: {
            vehiclePrice: calculation.vehiclePrice,
            deposit: calculation.deposit,
            termMonths: calculation.termMonths,
            apr: calculation.apr,
            principal: calculation.principal,
            monthlyPayment: calculation.monthlyPayment,
            totalRepayable: calculation.totalRepayable,
            totalInterest: calculation.totalInterest,
          }
        }),
      })
      
      if (!response.ok) throw new Error('Failed')
      setIsSuccess(true)
      setName('')
      setEmail('')
      setPhone('')
      setMessage('')
    } catch (err) {
      setError('Failed to submit. Call us directly.')
    } finally {
      setIsSubmitting(false)
    }
  }
  
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="border-b border-border section-py-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2.5 mb-2">
            <Calculator className="w-5 h-5 text-primary" />
            <p className="eyebrow">Estimate payments</p>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">Finance calculator</h1>
          <p className="text-muted-foreground">See your monthly options. No commitment.</p>
        </div>
      </section>

      <div className="container mx-auto px-4 section-py-sm">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Calculator */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-card rounded-xl border border-border p-6">
              <h2 className="text-lg font-semibold text-foreground mb-5">Calculate</h2>
              
              <div className="space-y-5">
                <div>
                  <Label className="text-foreground font-medium mb-2 block">Vehicle price</Label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">€</span>
                    <Input
                      type="number"
                      value={vehiclePrice}
                      onChange={(e) => setVehiclePrice(Number(e.target.value) || 0)}
                      className="pl-8 h-12 text-lg"
                      min={0}
                      step={500}
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-foreground font-medium mb-2 block">Deposit</Label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">€</span>
                    <Input
                      type="number"
                      value={deposit}
                      onChange={(e) => setDeposit(Number(e.target.value) || 0)}
                      className="pl-8 h-12 text-lg"
                      min={0}
                      max={vehiclePrice}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Typically 10–20%</p>
                </div>

                <div>
                  <Label className="text-foreground font-medium mb-2 block">Term</Label>
                  <select
                    value={termMonths}
                    onChange={(e) => setTermMonths(Number(e.target.value))}
                    className="w-full h-12 px-4 rounded-lg border border-border bg-secondary/50 text-foreground"
                  >
                    {FINANCE_TERM_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label className="text-foreground font-medium mb-2 block">APR (%)</Label>
                  <div className="flex items-center gap-3">
                    <Input
                      type="number"
                      value={apr}
                      onChange={(e) => {
                        const val = Number(e.target.value)
                        if (val >= MIN_APR && val <= MAX_APR) setApr(val)
                      }}
                      className="h-12"
                      min={MIN_APR}
                      max={MAX_APR}
                      step={0.1}
                    />
                    <span className="text-muted-foreground">%</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Typical: 5.9%–9.9%</p>
                </div>
              </div>
            </div>

            {/* Results */}
            <div className="bg-card rounded-xl border border-border p-6">
              <h2 className="text-lg font-semibold text-foreground mb-5 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Estimate
              </h2>
              
              <div className="bg-primary/5 border border-primary/10 rounded-xl p-5 mb-5">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Monthly payment</p>
                <p className="text-4xl font-bold text-primary">{formatEUR(calculation.monthlyPayment)}</p>
                <p className="text-sm text-muted-foreground mt-1">for {termMonths} months</p>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted-foreground">Amount financed</span>
                  <span className="font-medium text-foreground">{formatEUR(calculation.principal)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted-foreground">Total repayable</span>
                  <span className="font-medium text-foreground">{formatEUR(calculation.totalRepayable)}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-muted-foreground">Total interest</span>
                  <span className="font-medium text-foreground">{formatEUR(calculation.totalInterest)}</span>
                </div>
              </div>

              <div className="mt-5 p-3 bg-warning/5 border border-warning/20 rounded-lg">
                <div className="flex gap-2">
                  <AlertCircle className="w-4 h-4 text-warning flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-muted-foreground">
                    Estimate only. Final terms subject to approval.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quote Form */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              {!isSuccess ? (
                <div className="bg-card rounded-xl border border-border p-5">
                  <h2 className="text-lg font-semibold text-foreground mb-1">Request a quote</h2>
                  <p className="text-sm text-muted-foreground mb-5">Get personalized options.</p>
                  
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <Label className="text-foreground text-sm font-medium">Name</Label>
                      <Input value={name} onChange={(e) => setName(e.target.value)} required className="mt-1" />
                    </div>
                    <div>
                      <Label className="text-foreground text-sm font-medium">Email</Label>
                      <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1" />
                    </div>
                    <div>
                      <Label className="text-foreground text-sm font-medium">Phone</Label>
                      <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required className="mt-1" />
                    </div>
                    <div>
                      <Label className="text-foreground text-sm font-medium">Contact preference</Label>
                      <select
                        value={contactMethod}
                        onChange={(e) => setContactMethod(e.target.value)}
                        className="w-full h-11 px-4 mt-1 rounded-lg border border-border bg-secondary/50 text-foreground"
                      >
                        <option value="phone">Phone</option>
                        <option value="email">Email</option>
                        <option value="whatsapp">WhatsApp</option>
                      </select>
                    </div>

                    {error && (
                      <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                        <p className="text-sm text-destructive">{error}</p>
                      </div>
                    )}

                    <Button type="submit" className="w-full" disabled={isSubmitting}>
                      {isSubmitting ? 'Sending...' : 'Request quote'}
                    </Button>
                  </form>
                </div>
              ) : (
                <div className="bg-card rounded-xl border border-border p-5 text-center">
                  <div className="w-12 h-12 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircle2 className="w-6 h-6 text-success" />
                  </div>
                  <h2 className="text-lg font-semibold text-foreground mb-1">Request received</h2>
                  <p className="text-sm text-muted-foreground mb-5">We&apos;ll be in touch within 24 hours.</p>
                  
                  <div className="space-y-2">
                    <Button asChild variant="outline" className="w-full" size="sm">
                      <a href={`tel:${dealerProfile.phone}`}>
                        <Phone className="w-4 h-4 mr-2" />
                        {dealerProfile.phone}
                      </a>
                    </Button>
                    <Button asChild variant="outline" className="w-full" size="sm">
                      <a href={`mailto:${dealerProfile.email}`}>
                        <Mail className="w-4 h-4 mr-2" />
                        Email
                      </a>
                    </Button>
                  </div>
                  
                  <Button onClick={() => setIsSuccess(false)} variant="ghost" className="w-full mt-4" size="sm">
                    Submit another
                  </Button>
                </div>
              )}

              {/* Trade value CTA */}
              <div className="mt-4 p-4 bg-card rounded-xl border border-border">
                <p className="text-sm font-medium text-foreground mb-1">Have a trade-in?</p>
                <p className="text-xs text-muted-foreground mb-3">Get your value estimate</p>
                <Button asChild variant="outline" size="sm" className="w-full">
                  <Link href="/sell-your-car">Value your trade</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
