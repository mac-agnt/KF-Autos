'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { MessageCircle, Phone, Send, CheckCircle2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type Variant = 'desktop' | 'mobile'
type PreferredTime = 'today' | 'tomorrow' | 'this_week'

interface InstantEnquiryProps {
  variant: Variant
  vehicleId: string
  vehicleLabel: string
  registration?: string
  phoneNumber: string
  whatsappNumber?: string
  responseTimeCopy?: string
}

function digitsOnly(value: string) {
  return value.replace(/\D/g, '')
}

function track(name: string, payload: Record<string, unknown>) {
  // Lightweight tracking hooks; replace with analytics integration later.
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(name, { detail: payload }))
  }
  console.log(name, payload)
}

export default function InstantEnquiry({
  variant,
  vehicleId,
  vehicleLabel,
  registration,
  phoneNumber,
  whatsappNumber,
  responseTimeCopy = 'Typical response within 2 hours',
}: InstantEnquiryProps) {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [preferredTime, setPreferredTime] = useState<PreferredTime>('today')
  const nameInputRef = useRef<HTMLInputElement>(null)

  const hasWhatsApp = Boolean(whatsappNumber)
  const waNumber = useMemo(() => digitsOnly(whatsappNumber || ''), [whatsappNumber])
  const prefillText = `Hi, is the ${vehicleLabel}${registration ? ` (${registration})` : ''} still available? Can I view today?`
  const whatsappHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(prefillText)}`

  useEffect(() => {
    if (!isFormOpen) return
    const timeout = setTimeout(() => nameInputRef.current?.focus(), 120)
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsFormOpen(false)
    }
    window.addEventListener('keydown', onEscape)
    return () => {
      clearTimeout(timeout)
      window.removeEventListener('keydown', onEscape)
    }
  }, [isFormOpen])

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ vehicleId?: string }>).detail
      if (!detail?.vehicleId || detail.vehicleId === vehicleId) {
        setIsFormOpen(true)
        setIsSuccess(false)
      }
    }
    window.addEventListener('instant-enquiry-open', handler as EventListener)
    return () => window.removeEventListener('instant-enquiry-open', handler as EventListener)
  }, [vehicleId])

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setIsSubmitting(true)
    try {
      const response = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'quick_enquiry',
          vehicleId,
          vehicleLabel,
          registration,
          name,
          phone,
          preferredTime,
        }),
      })
      if (!response.ok) throw new Error('Failed to submit enquiry')
      setIsSuccess(true)
      track('enquiry_quick_submit_success', { vehicleId, variant, preferredTime })
    } catch (error) {
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  function openForm() {
    setIsFormOpen(true)
    setIsSuccess(false)
    track('enquiry_quick_open', { vehicleId, variant })
  }

  function handleCallClick() {
    track('enquiry_call_click', { vehicleId, variant })
  }

  function handleWhatsAppClick() {
    track('enquiry_whatsapp_click', { vehicleId, variant })
  }

  if (variant === 'mobile') {
    return (
      <>
        <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/96 backdrop-blur-xl pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          <div className="px-3 pt-2 grid grid-cols-3 gap-2">
            <a
              href={`tel:${phoneNumber}`}
              onClick={handleCallClick}
              className="h-10 rounded-lg border border-border text-foreground text-xs font-medium inline-flex items-center justify-center gap-1.5"
            >
              <Phone className="w-3.5 h-3.5" />
              Call now
            </a>
            {hasWhatsApp ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                onClick={handleWhatsAppClick}
                className="h-10 rounded-lg bg-primary text-primary-foreground text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp
              </a>
            ) : (
              <span className="h-10 rounded-lg border border-border text-muted-foreground text-xs font-medium inline-flex items-center justify-center">
                WhatsApp
              </span>
            )}
            <button
              type="button"
              onClick={openForm}
              className="h-10 rounded-lg border border-border text-foreground text-xs font-medium inline-flex items-center justify-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              15-sec enquiry
            </button>
          </div>
        </div>

        {isFormOpen && (
          <div className="lg:hidden fixed inset-x-3 bottom-[78px] z-40 rounded-2xl border border-border bg-card/96 backdrop-blur-xl p-4 shadow-[0_20px_40px_-28px_hsl(0_0%_0%/0.9)]">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold text-foreground">15-sec enquiry</p>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="w-8 h-8 rounded-md inline-flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/60"
                aria-label="Close quick enquiry form"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <QuickForm
              name={name}
              phone={phone}
              preferredTime={preferredTime}
              isSubmitting={isSubmitting}
              isSuccess={isSuccess}
              onNameChange={setName}
              onPhoneChange={setPhone}
              onPreferredTimeChange={setPreferredTime}
              onSubmit={handleSubmit}
              nameInputRef={nameInputRef}
              responseTimeCopy={responseTimeCopy}
            />
          </div>
        )}
      </>
    )
  }

  return (
    <div className="space-y-2.5">
      {hasWhatsApp && (
        <Button asChild className="w-full h-11">
          <a href={whatsappHref} target="_blank" rel="noreferrer" onClick={handleWhatsAppClick}>
            <MessageCircle className="w-4 h-4 mr-2" />
            WhatsApp (fast reply)
          </a>
        </Button>
      )}
      <Button asChild variant="outline" className="w-full h-11">
        <a href={`tel:${phoneNumber}`} onClick={handleCallClick}>
          <Phone className="w-4 h-4 mr-2" />
          Call now
        </a>
      </Button>
      <Button variant="outline" className="w-full h-11" onClick={openForm}>
        <Send className="w-4 h-4 mr-2" />
        15-sec enquiry
      </Button>
      <p className="text-xs text-muted-foreground">{responseTimeCopy}</p>

      {isFormOpen && (
        <div className="rounded-lg border border-border bg-background/55 p-3">
          <QuickForm
            name={name}
            phone={phone}
            preferredTime={preferredTime}
            isSubmitting={isSubmitting}
            isSuccess={isSuccess}
            onNameChange={setName}
            onPhoneChange={setPhone}
            onPreferredTimeChange={setPreferredTime}
            onSubmit={handleSubmit}
            nameInputRef={nameInputRef}
            responseTimeCopy={responseTimeCopy}
          />
        </div>
      )}
    </div>
  )
}

interface QuickFormProps {
  name: string
  phone: string
  preferredTime: PreferredTime
  isSubmitting: boolean
  isSuccess: boolean
  onNameChange: (value: string) => void
  onPhoneChange: (value: string) => void
  onPreferredTimeChange: (value: PreferredTime) => void
  onSubmit: (event: React.FormEvent) => void
  nameInputRef: React.RefObject<HTMLInputElement>
  responseTimeCopy: string
}

function QuickForm({
  name,
  phone,
  preferredTime,
  isSubmitting,
  isSuccess,
  onNameChange,
  onPhoneChange,
  onPreferredTimeChange,
  onSubmit,
  nameInputRef,
  responseTimeCopy,
}: QuickFormProps) {
  if (isSuccess) {
    return (
      <div className="rounded-lg border border-border bg-card/60 p-3">
        <p className="text-sm font-semibold text-foreground inline-flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-primary" />
          Sent. We&apos;ll get back within 2 hours.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-2.5">
      <div>
        <Label htmlFor="instant-enquiry-name">Name</Label>
        <Input
          ref={nameInputRef}
          id="instant-enquiry-name"
          value={name}
          onChange={(event) => onNameChange(event.target.value)}
          placeholder="Your name"
          required
        />
      </div>
      <div>
        <Label htmlFor="instant-enquiry-phone">Phone</Label>
        <Input
          id="instant-enquiry-phone"
          type="tel"
          value={phone}
          onChange={(event) => onPhoneChange(event.target.value)}
          placeholder="+353..."
          required
        />
      </div>
      <div>
        <Label>Preferred time</Label>
        <div className="mt-1 grid grid-cols-3 gap-2">
          {[
            { value: 'today', label: 'Today' },
            { value: 'tomorrow', label: 'Tomorrow' },
            { value: 'this_week', label: 'This week' },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onPreferredTimeChange(option.value as PreferredTime)}
              className={`h-9 rounded-lg border text-xs font-medium transition-colors ${
                preferredTime === option.value
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border text-muted-foreground hover:text-foreground'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      <Button type="submit" className="w-full h-10 text-sm" disabled={isSubmitting}>
        {isSubmitting ? 'Sending...' : 'Send'}
      </Button>
      <p className="text-[11px] text-muted-foreground">{responseTimeCopy}</p>
    </form>
  )
}
