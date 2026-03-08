'use client'

import Link from 'next/link'
import { MessageCircle, Phone, Mail } from 'lucide-react'

interface StickyActionBarMobileProps {
  phone: string
  whatsapp: string
}

function digitsOnly(value: string) {
  return value.replace(/\D/g, '')
}

export default function StickyActionBarMobile({ phone, whatsapp }: StickyActionBarMobileProps) {
  const waMessage = encodeURIComponent("Hi, I'm interested in this vehicle.")
  const waNumber = digitsOnly(whatsapp)

  function handleEnquire() {
    const section = document.getElementById('enquire')
    section?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setTimeout(() => {
      const input = document.getElementById('enquire-name') as HTMLInputElement | null
      input?.focus()
    }, 350)
  }

  return (
    <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/96 backdrop-blur-xl pb-[max(0.5rem,env(safe-area-inset-bottom))]">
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
        <button
          type="button"
          onClick={handleEnquire}
          className="h-10 rounded-lg bg-primary text-primary-foreground text-xs font-semibold inline-flex items-center justify-center gap-1.5"
        >
          <Mail className="w-3.5 h-3.5" />
          Enquire
        </button>
      </div>
    </div>
  )
}
