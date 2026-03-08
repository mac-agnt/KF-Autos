import { Card, CardContent } from '@/components/ui/card'
import { dealerInfo } from '@/data/dealer'
import { CheckCircle2, MapPin, Phone, Mail } from 'lucide-react'

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="border-b border-border section-py-sm">
        <div className="container mx-auto px-4">
          <p className="eyebrow mb-2">Since 1995</p>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">About us</h1>
          <p className="text-muted-foreground">Family-run dealership serving Dublin.</p>
        </div>
      </section>

      <div className="container mx-auto px-4 section-py-sm">
        <div className="max-w-3xl mx-auto space-y-6">
          <Card>
            <CardContent className="pt-6">
              <h2 className="text-xl font-semibold text-foreground mb-4">Our story</h2>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                {dealerInfo.name} is a family-run dealership serving the Irish market for over 25 years. 
                We specialize in quality used and new vehicles, offering competitive pricing, flexible 
                finance, and comprehensive after-sales service.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Our approach is simple: transparent pricing, thorough inspections, and service that 
                earns loyalty. No pressure, no hidden fees.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <h2 className="text-xl font-semibold text-foreground mb-4">Why choose us</h2>
              <ul className="space-y-3">
                {[
                  'Every vehicle inspected and HPI checked',
                  'Transparent pricing, no hidden fees',
                  'Flexible finance options',
                  'Part exchange welcome',
                  'Warranty options available',
                  'Professional after-sales service',
                ].map((item, idx) => (
                  <li key={idx} className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
                    <span className="text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <h2 className="text-xl font-semibold text-foreground mb-4">Visit us</h2>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground">{dealerInfo.name}</p>
                    <p className="text-muted-foreground">{dealerInfo.address.full}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-primary" />
                  <a href={`tel:${dealerInfo.contact.phone}`} className="text-foreground hover:text-primary transition-colors">
                    {dealerInfo.contact.phone}
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-primary" />
                  <a href={`mailto:${dealerInfo.contact.email}`} className="text-foreground hover:text-primary transition-colors">
                    {dealerInfo.contact.email}
                  </a>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
