import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { ArrowRight, Phone, TrendingUp, Calculator, Sparkles } from 'lucide-react'
import { getFeaturedVehicles } from '@/lib/vehicles'
import { dealerInfo as dealer } from '@/data/dealer'
import VehicleGrid from '@/components/vehicles/VehicleGrid'
import HeroInventorySearch from '@/components/search/HeroInventorySearch'
import JustArrivedRoboRail from '@/components/home/JustArrivedRoboRail'
import WhyBuyFromUsAssurance from '@/components/home/WhyBuyFromUsAssurance'
import ReviewsStrip from '@/components/home/ReviewsStrip'

export default async function HomePage() {
  const featuredVehicles = (await getFeaturedVehicles()).slice(0, 4)

  return (
    <>
      {/* Hero Section - Editorial */}
      <section className="relative bg-background overflow-hidden min-h-[620px] lg:min-h-[680px]">
        {/* Hero image visual layer */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="relative h-full w-full hero-kenburns">
            <Image
              src="/hero.avif"
              alt=""
              aria-hidden="true"
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />
          </div>

          {/* Readability + cinematic blending overlays */}
          <div className="absolute inset-0 bg-gradient-to-br from-black/75 via-black/38 to-transparent md:from-black/72 md:via-black/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/50 via-transparent to-primary/12" />
          <div className="absolute inset-0 bg-gradient-to-t from-background/82 via-transparent to-transparent md:from-background/68" />
          <div className="absolute inset-0 hero-noise opacity-[0.07]" />
        </div>

        {/* Subtle gradient accent */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.04] via-transparent to-transparent" />
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/[0.03] to-transparent" />
        
        <div className="relative z-20 container mx-auto px-4 pt-28 md:pt-32 lg:pt-36 pb-10 md:pb-12 lg:pb-16">
          <div className="max-w-editorial">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 backdrop-blur px-4 py-2 text-[0.68rem] uppercase tracking-[0.12em] text-foreground/90 mb-7">
              Dublin · Independent since 1995
              <Sparkles className="w-3.5 h-3.5 text-primary" />
            </p>
            <h1 className="text-foreground mb-7 drop-shadow-[0_18px_45px_rgba(0,0,0,0.55)]">
              Selected vehicles.<br />
              Priced with clarity.
            </h1>
            <p className="text-lg text-muted-foreground max-w-xl mb-12 leading-relaxed">
              Curated stock, transparent pricing, and fast follow-up from a family-run showroom in Sandyford.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button asChild size="xl" className="group">
                <Link href="/used-cars">
                  View stock
                  <ArrowRight className="ml-2 w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </Button>
              
              <Button asChild size="xl" variant="outline">
                <Link href="/sell-your-car">
                  <TrendingUp className="mr-2 w-4 h-4" />
                  Value your trade
                </Link>
              </Button>
            </div>

            <div className="mt-8 md:mt-10 w-full max-w-[1100px]">
              <HeroInventorySearch />
            </div>
          </div>
        </div>
      </section>

      <JustArrivedRoboRail />
      <WhyBuyFromUsAssurance />
      <ReviewsStrip />

      {/* Featured Inventory - Gallery Style */}
      <section className="section-py">
        <div className="container mx-auto px-4">
          <div className="max-w-editorial mb-12">
            <p className="eyebrow mb-3">Featured stock</p>
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <h2 className="text-foreground">Selected vehicles</h2>
              <Link 
                href="/used-cars" 
                className="inline-flex items-center text-sm text-primary hover:text-primary/80 font-medium transition-colors press-feedback group"
              >
                View all
                <ArrowRight className="ml-1.5 w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
          
          <VehicleGrid vehicles={featuredVehicles} />
          
          <div className="text-center mt-12 sm:hidden">
            <Button asChild>
              <Link href="/used-cars">View all stock</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Two Premium Panels - Sell/Trade + Finance */}
      <section className="section-py-sm bg-card/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-editorial mx-auto">
            {/* Sell/Trade Panel */}
            <div className="panel-edgelit p-8 md:p-10">
              <p className="eyebrow mb-4">Sell or trade</p>
              <h3 className="text-foreground mb-3">Get your value in seconds</h3>
              <p className="text-muted-foreground text-sm mb-8 leading-relaxed">
                Enter your reg and mileage. We'll follow up with a detailed valuation within 24 hours.
              </p>
              
              <div className="flex items-center gap-6 mb-8 text-xs text-muted-foreground">
                <span className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">1</span>
                  Enter details
                </span>
                <span className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">2</span>
                  Get estimate
                </span>
                <span className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">3</span>
                  We follow up
                </span>
              </div>

              <Button asChild size="lg">
                <Link href="/sell-your-car">
                  Value your trade
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
            </div>

            {/* Finance Panel */}
            <div className="panel-edgelit p-8 md:p-10">
              <p className="eyebrow mb-4">Finance</p>
              <h3 className="text-foreground mb-3">Estimate monthly payments</h3>
              <p className="text-muted-foreground text-sm mb-8 leading-relaxed">
                See your options with our calculator. Multiple lenders, competitive rates, quick approval.
              </p>
              
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Calculator className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">From 5.9% APR</p>
                  <p className="text-xs text-muted-foreground">Subject to approval</p>
                </div>
              </div>

              <Button asChild size="lg" variant="secondary">
                <Link href="/finance-calculator">
                  Calculate payments
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* About Strip */}
      <section className="section-py-sm border-t border-border">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <p className="eyebrow mb-4">About</p>
            <h2 className="text-foreground mb-5">Family-run since 1995</h2>
            <p className="text-muted-foreground mb-10 leading-relaxed">
              Three decades in Dublin. Quality stock, honest pricing, and service that brings people back. 
              Visit our showroom in Sandyford.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg">
                <a href={`tel:${dealer.contact.phone}`}>
                  <Phone className="mr-2 w-4 h-4" />
                  {dealer.contact.phone}
                </a>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/contact">Get directions</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
