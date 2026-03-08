'use client'

import Link from 'next/link'
import { MessageCircle, Phone, Mail } from 'lucide-react'

interface StickyActionsProps {
  phone: string
  whatsapp: string
}

function digitsOnly(value: string) {
  return value.replace(/\D/g, '')
}

export default function StickyActions({ phone, whatsapp }: StickyActionsProps) {
  const waNumber = digitsOnly(whatsapp)
  const waMessage = encodeURIComponent("Hi, I'm interested in your vehicles.")

  return (
    <>
      <div className="md:hidden fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/96 backdrop-blur-xl pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <div className="px-3 pt-2 grid grid-cols-3 gap-2">
          <a
            href={`tel:${phone}`}
            className="h-10 rounded-lg border border-border text-foreground text-xs font-medium inline-flex items-center justify-center gap-1.5"
          >
            <Phone className="w-3.5 h-3.5" />
            Call
          </a>
          <a
            href={`https://wa.me/${waNumber}?text=${waMessage}`}
            target="_blank"
            rel="noreferrer"
            className="h-10 rounded-lg border border-border text-foreground text-xs font-medium inline-flex items-center justify-center gap-1.5"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            WhatsApp
          </a>
          <Link
            href="/contact"
            className="h-10 rounded-lg bg-primary text-primary-foreground text-xs font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <Mail className="w-3.5 h-3.5" />
            Enquire
          </Link>
        </div>
      </div>

      <div className="hidden md:flex fixed bottom-6 right-6 z-30 rounded-full border border-border bg-background/92 backdrop-blur-xl p-1.5 gap-1.5 shadow-[0_12px_24px_-18px_hsl(0_0%_0%/0.9)]">
        <a
          href={`tel:${phone}`}
          className="h-10 px-3 rounded-full text-sm font-medium text-foreground hover:bg-muted/60 transition-colors inline-flex items-center gap-1.5"
        >
          <Phone className="w-4 h-4" />
          Call
        </a>
        <a
          href={`https://wa.me/${waNumber}?text=${waMessage}`}
          target="_blank"
          rel="noreferrer"
          className="h-10 px-3 rounded-full text-sm font-medium text-foreground hover:bg-muted/60 transition-colors inline-flex items-center gap-1.5"
        >
          <MessageCircle className="w-4 h-4" />
          WhatsApp
        </a>
        <Link
          href="/contact"
          className="h-10 px-4 rounded-full text-sm font-semibold bg-primary text-primary-foreground hover:opacity-95 transition-opacity inline-flex items-center gap-1.5"
        >
          <Mail className="w-4 h-4" />
          Enquire
        </Link>
      </div>
    </>
  )
}
