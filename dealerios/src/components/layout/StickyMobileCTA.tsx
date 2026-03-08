'use client'

import { Phone, MessageCircle, Mail, Car } from 'lucide-react'
import Link from 'next/link'
import { dealerInfo } from '@/data/dealer'

interface StickyMobileCTAProps {
  onEnquireClick?: () => void
  enquireLabel?: string
}

export default function StickyMobileCTA({ 
  onEnquireClick, 
  enquireLabel = 'Enquire' 
}: StickyMobileCTAProps) {
  const whatsappNumber = dealerInfo.contact.whatsapp.replace(/[^0-9]/g, '')
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=Hi, I'm interested in your vehicles.`

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden">
      {/* Background with glass effect */}
      <div className="glass border-t border-border/50 safe-bottom">
        <div className="grid grid-cols-4 gap-1 px-2 py-2">
          {/* Call */}
          <a
            href={`tel:${dealerInfo.contact.phone}`}
            className="flex flex-col items-center justify-center py-2 px-1 rounded-lg hover:bg-muted/50 transition-colors press-feedback"
          >
            <Phone className="w-5 h-5 text-primary mb-1" />
            <span className="text-[10px] font-medium text-muted-foreground">Call</span>
          </a>

          {/* WhatsApp */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center py-2 px-1 rounded-lg hover:bg-muted/50 transition-colors press-feedback"
          >
            <MessageCircle className="w-5 h-5 text-success mb-1" />
            <span className="text-[10px] font-medium text-muted-foreground">WhatsApp</span>
          </a>

          {/* Enquire */}
          <button
            onClick={onEnquireClick}
            className="flex flex-col items-center justify-center py-2 px-1 rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors press-feedback"
          >
            <Mail className="w-5 h-5 text-primary mb-1" />
            <span className="text-[10px] font-semibold text-primary">{enquireLabel}</span>
          </button>

          {/* Stock */}
          <Link
            href="/used-cars"
            className="flex flex-col items-center justify-center py-2 px-1 rounded-lg hover:bg-muted/50 transition-colors press-feedback"
          >
            <Car className="w-5 h-5 text-muted-foreground mb-1" />
            <span className="text-[10px] font-medium text-muted-foreground">Stock</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
