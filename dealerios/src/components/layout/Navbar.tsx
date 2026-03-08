'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import MobileMenu from './MobileMenu'
import { dealerInfo, dealerProfile } from '@/data/dealer'

interface NavbarProps {
  dealerName?: string
  logoUrl?: string | null
}

const navLinks = [
  { label: 'Stock', href: '/used-cars' },
  { label: 'New', href: '/new-cars' },
  { label: 'Electric', href: '/electric' },
  { label: 'Offers', href: '/sale' },
  { label: 'Finance', href: '/finance-calculator' },
  { label: 'Sell', href: '/sell-your-car' },
]

export function Navbar({ dealerName, logoUrl }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const pathname = usePathname()
  const name = dealerName || dealerInfo.name
  const headerLogo = logoUrl || '/logo-header.png'

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <>
      <nav className={`sticky top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'py-2.5' : 'py-4 md:py-5'
      }`}>
        <div className="container mx-auto px-4">
          <div
            className={`rounded-2xl px-3 sm:px-5 py-2.5 md:py-3.5 flex items-center justify-between transition-all duration-300 ${
              isScrolled
                ? 'bg-background/92 backdrop-blur-xl border border-border/70 shadow-[0_18px_30px_-28px_hsl(0_0%_0%/0.9)]'
                : 'bg-background/80 backdrop-blur-lg border border-border/45'
            }`}
          >
            {/* Left: Logo */}
            <Link 
              href="/" 
              className="flex items-center gap-3 group press-feedback"
            >
              <Image
                src={headerLogo}
                alt={name}
                width={156}
                height={36}
                priority
                className="h-8 md:h-9 w-auto object-contain"
              />
            </Link>

            {/* Center: Nav links (desktop) */}
            <div className="hidden lg:flex items-center gap-0.5 mx-6">
              {navLinks.map((link) => {
                const isActive = pathname === link.href || 
                  (link.href !== '/' && pathname.startsWith(link.href))
                
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`
                      relative px-3.5 py-1.5 text-[0.8125rem] font-medium rounded-full
                      transition-all duration-200 press-feedback
                      ${isActive 
                        ? 'text-primary bg-primary/10' 
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/30'
                      }
                    `}
                  >
                    {link.label}
                  </Link>
                )
              })}
            </div>

            {/* Right: CTAs */}
            <div className="flex items-center gap-2 md:gap-3">
              <Button asChild size="sm" variant="outline" className="hidden md:flex h-10 px-4 text-[0.8125rem]">
                <Link href="/used-cars">View Stock</Link>
              </Button>
              <Button asChild size="sm" variant="outline" className="hidden lg:flex h-10 px-4 text-[0.8125rem]">
                <Link href="/finance-calculator">Calculate Finance</Link>
              </Button>
              <Button asChild size="sm" className="h-10 px-4 md:px-5 text-[0.78rem] md:text-[0.8125rem] tracking-[0.08em] uppercase">
                <Link href="/contact">{isScrolled ? 'Book' : 'Book a Viewing'}</Link>
              </Button>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden p-2 text-foreground hover:bg-muted/30 rounded-full transition-colors press-feedback"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        navLinks={[
          { label: 'Home', href: '/' },
          ...navLinks,
          { label: 'Contact', href: '/contact' },
        ]}
        dealer={dealerProfile}
      />
    </>
  )
}
