import Link from 'next/link'

export default function WarrantyTermsPage() {
  return (
    <main className="min-h-screen bg-background">
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4 max-w-3xl">
          <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground mb-2">Warranty terms</p>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-foreground mb-4">Warranty coverage overview</h1>
          <p className="text-sm text-muted-foreground mb-6">
            Warranty terms vary by vehicle age, mileage, and product selected at point of sale.
            This page is a summary only. Final terms are confirmed in writing before handover.
          </p>

          <div className="rounded-2xl border border-border bg-card/65 p-5 space-y-4">
            <div>
              <h2 className="text-base font-semibold text-foreground mb-1">What is usually included</h2>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>Major mechanical and electrical component failures</li>
                <li>Nationwide approved repair network where applicable</li>
                <li>Roadside support on selected plans</li>
              </ul>
            </div>

            <div>
              <h2 className="text-base font-semibold text-foreground mb-1">Typical exclusions</h2>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>Wear and tear items</li>
                <li>Routine servicing and consumables</li>
                <li>Damage caused by misuse or neglect</li>
              </ul>
            </div>

            <div>
              <h2 className="text-base font-semibold text-foreground mb-1">Need exact terms for a specific car?</h2>
              <p className="text-sm text-muted-foreground">
                Ask our team for the car-specific warranty booklet and claim limits before purchase.
              </p>
            </div>
          </div>

          <div className="mt-6">
            <Link href="/contact" className="inline-flex items-center rounded-lg border border-border px-4 h-10 text-sm font-medium text-foreground hover:bg-muted/40">
              Contact us for full warranty terms
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
