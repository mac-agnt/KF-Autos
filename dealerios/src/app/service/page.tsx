import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { dealerInfo } from '@/data/dealer'
import { Wrench, Calendar, Shield, CheckCircle2, Phone, Mail } from 'lucide-react'

export default function ServicePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="border-b border-border section-py-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2.5 mb-2">
            <Wrench className="w-5 h-5 text-primary" />
            <p className="eyebrow">Maintenance</p>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">Service</h1>
          <p className="text-muted-foreground">Professional care for all makes and models.</p>
        </div>
      </section>

      <div className="container mx-auto px-4 section-py-sm">
        {/* Packages */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
          {[
            { title: 'Interim', price: '€89', items: ['Oil & filter', 'Brake check', 'Tyre check', 'Fluid levels', 'Visual inspection'] },
            { title: 'Full', price: '€179', items: ['All interim items', 'Air filter', 'Cabin filter', 'Full inspection', 'Health report'], featured: true },
            { title: 'Major', price: '€299', items: ['All full items', 'Spark plugs', 'Fuel filter', 'Brake fluid', 'Extended inspection'] },
          ].map((pkg, idx) => (
            <Card key={idx} className={pkg.featured ? 'border-primary/30' : ''}>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  {pkg.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-primary mb-4">From {pkg.price}</p>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {pkg.items.map((item, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="w-1 h-1 bg-primary rounded-full" />
                      {item}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* NCT */}
        <Card className="mb-10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-foreground">
              <Shield className="h-5 w-5 text-primary" />
              NCT Preparation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-5">Pass first time with our comprehensive pre-test service.</p>
            <div className="grid grid-cols-2 gap-4 mb-5">
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">Included</h4>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  {['Full NCT check', 'Lights & indicators', 'Brakes & suspension', 'Tyres & wheels'].map((item, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">Benefits</h4>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  {['Pass guarantee', 'Detailed report', 'Same-day repairs', 'Competitive pricing'].map((item, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="text-xl font-bold text-primary">From €79</p>
          </CardContent>
        </Card>

        {/* Book */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-foreground">
              <Calendar className="h-5 w-5 text-primary" />
              Book your service
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-5">Contact us to schedule.</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button size="lg" asChild>
                <a href={`tel:${dealerInfo.contact.phone}`}>
                  <Phone className="mr-2 h-4 w-4" />
                  {dealerInfo.contact.phone}
                </a>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href={`mailto:${dealerInfo.contact.email}?subject=Service Booking`}>
                  <Mail className="mr-2 h-4 w-4" />
                  Email
                </a>
              </Button>
            </div>
            <div className="mt-5 pt-5 border-t border-border text-xs text-muted-foreground">
              <p>{dealerInfo.hours.weekday}</p>
              <p>{dealerInfo.hours.saturday}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
