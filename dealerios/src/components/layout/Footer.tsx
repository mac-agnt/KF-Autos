import Link from 'next/link'
import { Phone, Mail, MapPin } from 'lucide-react'
import { dealerInfo } from '@/data/dealer'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-card border-t border-border">
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="max-w-editorial mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-12">
            {/* Company Info */}
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-sm font-semibold text-primary-foreground">
                    {dealerInfo.name.charAt(0)}
                  </span>
                </div>
                <span className="font-medium text-foreground text-sm">{dealerInfo.name.split(' ').slice(0, 2).join(' ')}</span>
              </div>
              <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
                Family-run since 1995. Quality vehicles, transparent pricing.
              </p>
              <div className="flex items-start gap-2 text-xs text-muted-foreground">
                <MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-primary" />
                <span>{dealerInfo.address.area}, {dealerInfo.address.city}</span>
              </div>
            </div>

            {/* Browse */}
            <div>
              <h4 className="text-xs font-medium text-foreground uppercase tracking-wider mb-4">Browse</h4>
              <ul className="space-y-2.5">
                {[
                  { label: 'Used cars', href: '/used-cars' },
                  { label: 'New cars', href: '/new-cars' },
                  { label: 'Offers', href: '/sale' },
                  { label: 'Finance', href: '/finance-calculator' },
                  { label: 'Sell', href: '/sell-your-car' },
                ].map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-xs text-muted-foreground hover:text-primary transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="text-xs font-medium text-foreground uppercase tracking-wider mb-4">Contact</h4>
              <ul className="space-y-3">
                <li>
                  <a
                    href={`tel:${dealerInfo.contact.phone}`}
                    className="flex items-center gap-2 text-xs text-muted-foreground hover:text-primary transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-primary" />
                    {dealerInfo.contact.phone}
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${dealerInfo.contact.email}`}
                    className="flex items-center gap-2 text-xs text-muted-foreground hover:text-primary transition-colors break-all"
                  >
                    <Mail className="w-3.5 h-3.5 text-primary" />
                    {dealerInfo.contact.email}
                  </a>
                </li>
              </ul>
            </div>

            {/* Hours */}
            <div>
              <h4 className="text-xs font-medium text-foreground uppercase tracking-wider mb-4">Hours</h4>
              <ul className="space-y-1.5 text-xs">
                <li className="flex justify-between text-muted-foreground">
                  <span>Mon – Fri</span>
                  <span className="text-foreground">9–6</span>
                </li>
                <li className="flex justify-between text-muted-foreground">
                  <span>Saturday</span>
                  <span className="text-foreground">9–5</span>
                </li>
                <li className="flex justify-between text-muted-foreground">
                  <span>Sunday</span>
                  <span className="text-foreground">10–4</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="border-t border-border mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
            <p className="text-[0.6875rem] text-muted-foreground">
              © {currentYear} {dealerInfo.name}
            </p>
            <div className="flex items-center gap-5 text-[0.6875rem] text-muted-foreground">
              <Link href="/contact" className="hover:text-primary transition-colors">Contact</Link>
              <Link href="/service" className="hover:text-primary transition-colors">Service</Link>
              <Link href="/about" className="hover:text-primary transition-colors">About</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
