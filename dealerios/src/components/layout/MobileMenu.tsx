'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { X, Phone, Mail, ChevronRight, TrendingUp, Calculator } from 'lucide-react'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { DealerProfile } from '@/data/dealer'

interface MobileMenuProps {
  isOpen: boolean
  onClose: () => void
  navLinks: Array<{ label: string; href: string }>
  dealer: DealerProfile
}

export default function MobileMenu({
  isOpen,
  onClose,
  navLinks,
  dealer,
}: MobileMenuProps) {
  const pathname = usePathname()

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="w-[300px] sm:w-[360px] p-0 bg-card border-border">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-lg font-bold text-primary-foreground">
                  {dealer.tradingName?.charAt(0) || dealer.name.charAt(0)}
                </span>
              </div>
              <span className="font-semibold text-foreground">Menu</span>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted rounded-lg transition-colors press-feedback"
              aria-label="Close menu"
            >
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>

          {/* Featured Links */}
          <div className="p-3 border-b border-border">
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/finance-calculator"
                onClick={onClose}
                className="flex items-center gap-2 px-3 py-3 bg-primary/5 border border-primary/20 rounded-lg transition-colors hover:bg-primary/10 press-feedback"
              >
                <Calculator className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-foreground">Finance</span>
              </Link>
              <Link
                href="/sell-your-car"
                onClick={onClose}
                className="flex items-center gap-2 px-3 py-3 bg-primary/5 border border-primary/20 rounded-lg transition-colors hover:bg-primary/10 press-feedback"
              >
                <TrendingUp className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-foreground">Value trade</span>
              </Link>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 overflow-y-auto py-3">
            <div className="space-y-0.5 px-2">
              {navLinks.map((link) => {
                const isActive = pathname === link.href || 
                  (link.href !== '/' && pathname.startsWith(link.href))
                
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={onClose}
                    className={`
                      flex items-center justify-between px-4 py-3 text-sm font-medium rounded-lg
                      transition-all duration-200 press-feedback group
                      ${isActive 
                        ? 'bg-primary/10 text-primary' 
                        : 'text-foreground hover:bg-muted/50'
                      }
                    `}
                  >
                    <span>{link.label}</span>
                    <ChevronRight className={`w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                  </Link>
                )
              })}
            </div>
          </nav>

          {/* Contact Info */}
          <div className="p-4 border-t border-border space-y-2">
            <a
              href={`tel:${dealer.phone}`}
              className="flex items-center gap-3 p-3 hover:bg-muted/50 rounded-lg transition-colors press-feedback"
            >
              <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center">
                <Phone className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Call us</p>
                <p className="text-sm font-medium text-foreground">{dealer.phone}</p>
              </div>
            </a>

            <a
              href={`mailto:${dealer.email}`}
              className="flex items-center gap-3 p-3 hover:bg-muted/50 rounded-lg transition-colors press-feedback"
            >
              <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center">
                <Mail className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Email</p>
                <p className="text-sm font-medium text-foreground break-all">{dealer.email}</p>
              </div>
            </a>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
