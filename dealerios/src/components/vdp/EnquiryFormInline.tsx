'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

interface EnquiryFormInlineProps {
  vehicleTitle: string
}

export default function EnquiryFormInline({ vehicleTitle }: EnquiryFormInlineProps) {
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [message, setMessage] = useState(`Hi, I'm interested in the ${vehicleTitle}.`)
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <section id="enquire" className="rounded-2xl border border-border bg-card/70 p-5 md:p-6 scroll-mt-28">
      <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-foreground mb-2">Send an enquiry</h2>
      <p className="text-sm text-muted-foreground mb-4">We usually reply within 2 business hours.</p>

      {!submitted ? (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <Label htmlFor="enquire-name">Name</Label>
            <Input
              id="enquire-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
              required
            />
          </div>
          <div>
            <Label htmlFor="enquire-contact">Email or phone</Label>
            <Input
              id="enquire-contact"
              value={contact}
              onChange={(event) => setContact(event.target.value)}
              placeholder="you@email.com or +353..."
              required
            />
          </div>
          <div>
            <Label htmlFor="enquire-message">Message</Label>
            <Textarea
              id="enquire-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              className="min-h-[110px]"
            />
          </div>
          <Button type="submit" className="w-full sm:w-auto">Submit enquiry</Button>
        </form>
      ) : (
        <div className="rounded-lg border border-border bg-background/55 p-4">
          <p className="text-sm font-semibold text-foreground">Thanks - your enquiry is ready.</p>
          <p className="text-xs text-muted-foreground mt-1">Connect your lead endpoint here to send it live.</p>
        </div>
      )}
    </section>
  )
}
