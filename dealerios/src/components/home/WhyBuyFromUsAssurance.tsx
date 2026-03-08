'use client'

import { useState } from 'react'
import Link from 'next/link'
import { BadgeCheck, BadgeEuro, CheckCircle2, ShieldCheck, SlidersHorizontal } from 'lucide-react'

type Pillar = {
  icon: React.ComponentType<{ className?: string }>
  title: string
  detail: string
  verified?: boolean
  segment: string
}

const PILLARS: Pillar[] = [
  {
    icon: CheckCircle2,
    title: 'Fully Inspected',
    detail: 'Checked before it reaches the forecourt.',
    verified: true,
    segment: 'Inspected',
  },
  {
    icon: ShieldCheck,
    title: 'Verified History',
    detail: 'HPI and background checks completed.',
    verified: true,
    segment: 'History',
  },
  {
    icon: BadgeEuro,
    title: 'Transparent Pricing',
    detail: 'Clear pricing. No surprises.',
    segment: 'Pricing',
  },
  {
    icon: SlidersHorizontal,
    title: 'Flexible Finance',
    detail: 'Options tailored to your budget.',
    segment: 'Finance',
  },
]

function PillarCard({ pillar }: { pillar: Pillar }) {
  return (
    <article className="group rounded-2xl border border-border bg-card/55 p-4 md:p-5 transition-all duration-200 motion-reduce:transition-none hover:-translate-y-[1px] hover:border-foreground/20 hover:bg-card/70">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="h-9 w-9 rounded-full border border-border bg-background/55 flex items-center justify-center">
          <pillar.icon className="h-4 w-4 text-primary" />
        </div>
        {pillar.verified ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background/45 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
            <BadgeCheck className="h-3 w-3 text-primary" />
            Verified
          </span>
        ) : null}
      </div>
      <h3 className="text-sm md:text-base font-semibold text-foreground">{pillar.title}</h3>
      <p className="mt-1 text-xs md:text-sm text-muted-foreground max-w-[30ch]">{pillar.detail}</p>
    </article>
  )
}

function TrustStrip() {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <span className="rounded-full border border-border bg-card/60 px-2.5 py-1 text-xs font-medium text-foreground">4.8★</span>
      <span className="rounded-full border border-border bg-card/60 px-2.5 py-1 text-xs text-muted-foreground">127 Verified Reviews</span>
      <span className="rounded-full border border-border bg-card/60 px-2.5 py-1 text-xs text-muted-foreground">Family-Run Since 1995</span>
    </div>
  )
}

function MobilePillarSwitcher() {
  const [activePillar, setActivePillar] = useState(0)

  return (
    <div className="md:hidden mt-6">
      <div className="rounded-2xl border border-border bg-card/45 p-1.5">
        <div className="grid grid-cols-4 gap-1">
          {PILLARS.map((pillar, idx) => {
            const isActive = idx === activePillar
            return (
              <button
                key={pillar.title}
                type="button"
                onClick={() => setActivePillar(idx)}
                aria-pressed={isActive}
                className={`h-9 rounded-xl px-2 text-[11px] font-medium transition-colors duration-150 motion-reduce:transition-none ${
                  isActive
                    ? 'bg-primary/15 text-foreground border border-primary/30'
                    : 'text-muted-foreground border border-transparent'
                }`}
              >
                {pillar.segment}
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-2 flex items-center justify-center gap-1">
        {PILLARS.map((pillar, idx) => (
          <span
            key={`${pillar.title}-dot`}
            className={`h-1.5 rounded-full transition-all duration-150 motion-reduce:transition-none ${
              idx === activePillar ? 'w-4 bg-primary/75' : 'w-1.5 bg-border'
            }`}
          />
        ))}
      </div>

      <div key={PILLARS[activePillar].title} className="mt-3 animate-fade-in motion-reduce:animate-none">
        <PillarCard pillar={PILLARS[activePillar]} />
      </div>
    </div>
  )
}

export default function WhyBuyFromUsAssurance() {
  return (
    <section className="py-14 md:py-20 border-b border-border">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid md:grid-cols-[0.4fr_0.6fr] gap-7 md:gap-10 items-start">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground font-medium mb-3">
              Why buy from us
            </p>
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-foreground">
              Confidence built in.
            </h2>
            <p className="mt-3 text-sm md:text-base text-muted-foreground max-w-[38ch]">
              Inspection, history and pricing clarity - before you enquire.
            </p>

            <div className="mt-5">
              <TrustStrip />
            </div>

            <div className="mt-6 flex flex-col sm:flex-row md:flex-col lg:flex-row items-start lg:items-center gap-3">
              <Link
                href="/contact"
                className="inline-flex w-full sm:w-auto md:w-full lg:w-auto items-center justify-center rounded-lg h-11 px-5 text-sm font-medium bg-primary text-primary-foreground hover:opacity-95 transition-opacity"
              >
                Book a Viewing
              </Link>
              <Link
                href="/used-cars"
                className="inline-flex h-11 items-center justify-center text-sm font-medium text-foreground hover:text-primary transition-colors"
              >
                Browse Stock
              </Link>
            </div>
          </div>

          <div>
            <div className="hidden md:grid md:grid-cols-2 gap-4">
              {PILLARS.map((pillar) => (
                <PillarCard key={pillar.title} pillar={pillar} />
              ))}
            </div>

            <MobilePillarSwitcher />
          </div>
        </div>
      </div>
    </section>
  )
}
