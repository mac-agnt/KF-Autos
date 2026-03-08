'use client'

import { useState } from 'react'
import { Video, CheckCircle2, Phone, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface WalkaroundRequestModalProps {
  isOpen: boolean
  onClose: () => void
  carId: string
  carTitle: string
  dealerWhatsApp?: string
  dealerPhone?: string
}

const WALKAROUND_TOPICS = [
  { value: 'cold-start', label: 'Cold start / Engine bay' },
  { value: 'tyres', label: 'Tyres & Alloys' },
  { value: 'interior', label: 'Interior close-ups' },
  { value: 'damage', label: 'Any scratches/damage' },
  { value: 'service-history', label: 'Service history / NCT disc' },
  { value: 'boot', label: 'Boot space / Rear seats' },
  { value: 'test-drive', label: 'Test drive feel' },
  { value: 'other', label: 'Other / Add details' },
]

export default function WalkaroundRequestModal({
  isOpen,
  onClose,
  carId,
  carTitle,
  dealerWhatsApp,
  dealerPhone,
}: WalkaroundRequestModalProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [topic, setTopic] = useState('')
  const [notes, setNotes] = useState('')
  const [consentContact, setConsentContact] = useState(false)
  const [consentMarketing, setConsentMarketing] = useState(false)
  
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState('')
  
  const showNotesField = topic === 'other' || topic === ''
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    if (!name.trim()) {
      setError('Please enter your name')
      return
    }
    
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email')
      return
    }
    
    if (!consentContact) {
      setError('You must agree to be contacted')
      return
    }
    
    setIsSubmitting(true)
    
    try {
      const response = await fetch('/api/leads/walkaround', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          carId,
          name: name.trim(),
          email: email.trim(),
          topic: topic || null,
          notes: notes.trim() || null,
          consentContactVehicle: consentContact,
          consentMarketing,
        }),
      })
      
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to submit')
      }
      
      setIsSuccess(true)
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }
  
  const handleClose = () => {
    if (!isSubmitting) {
      onClose()
      setTimeout(() => {
        setName('')
        setEmail('')
        setTopic('')
        setNotes('')
        setConsentContact(false)
        setConsentMarketing(false)
        setIsSuccess(false)
        setError('')
      }, 300)
    }
  }
  
  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        {!isSuccess ? (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                <Video className="w-5 h-5 text-primary" />
                Request walkaround
              </DialogTitle>
              <DialogDescription>
                We&apos;ll record a personalized video of this {carTitle} and send it to you.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-5 mt-4">
              <div>
                <Label htmlFor="name" className="text-foreground font-medium">
                  Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="mt-1.5"
                  autoFocus
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <Label htmlFor="email" className="text-foreground font-medium">
                  Email <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="john@example.com"
                  className="mt-1.5"
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <Label htmlFor="topic" className="text-foreground font-medium">
                  Focus area
                </Label>
                <select
                  id="topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full h-11 px-4 rounded-lg border border-border bg-secondary/50 text-foreground mt-1.5"
                  disabled={isSubmitting}
                >
                  <option value="">Select (optional)</option>
                  {WALKAROUND_TOPICS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              {showNotesField && (
                <div>
                  <Label htmlFor="notes" className="text-foreground font-medium">
                    Notes (optional)
                  </Label>
                  <textarea
                    id="notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Any specific areas or questions?"
                    className="w-full min-h-[80px] px-4 py-3 rounded-lg border border-border bg-secondary/50 text-foreground resize-none mt-1.5"
                    disabled={isSubmitting}
                  />
                </div>
              )}

              <div className="space-y-3 pt-4 border-t border-border">
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="consent-contact"
                    checked={consentContact}
                    onCheckedChange={(checked) => setConsentContact(checked as boolean)}
                    disabled={isSubmitting}
                    className="mt-0.5"
                  />
                  <label htmlFor="consent-contact" className="text-sm text-muted-foreground cursor-pointer">
                    I agree to be contacted about this vehicle <span className="text-destructive">*</span>
                  </label>
                </div>

                <div className="flex items-start gap-3">
                  <Checkbox
                    id="consent-marketing"
                    checked={consentMarketing}
                    onCheckedChange={(checked) => setConsentMarketing(checked as boolean)}
                    disabled={isSubmitting}
                    className="mt-0.5"
                  />
                  <label htmlFor="consent-marketing" className="text-sm text-muted-foreground cursor-pointer">
                    Send me updates and offers (optional)
                  </label>
                </div>
              </div>

              {error && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                  <p className="text-sm text-destructive">{error}</p>
                </div>
              )}

              <Button
                type="submit"
                className="w-full h-11"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Sending...' : 'Send request'}
              </Button>
            </form>
          </>
        ) : (
          <div className="py-8">
            <div className="text-center">
              <div className="w-14 h-14 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-7 h-7 text-success" />
              </div>
              <h2 className="text-xl font-bold text-foreground mb-2">Request sent</h2>
              <p className="text-muted-foreground mb-6">
                We&apos;ll send the walkaround video to you soon.
              </p>
              
              {(dealerWhatsApp || dealerPhone) && (
                <div className="space-y-3 max-w-xs mx-auto">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Or contact us
                  </p>
                  
                  {dealerWhatsApp && (
                    <Button asChild variant="outline" className="w-full" size="sm">
                      <a
                        href={`https://wa.me/${dealerWhatsApp.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MessageCircle className="w-4 h-4 mr-2" />
                        WhatsApp
                      </a>
                    </Button>
                  )}
                  
                  {dealerPhone && (
                    <Button asChild variant="outline" className="w-full" size="sm">
                      <a href={`tel:${dealerPhone}`}>
                        <Phone className="w-4 h-4 mr-2" />
                        {dealerPhone}
                      </a>
                    </Button>
                  )}
                </div>
              )}
              
              <Button
                onClick={handleClose}
                variant="ghost"
                className="w-full mt-6"
                size="sm"
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
