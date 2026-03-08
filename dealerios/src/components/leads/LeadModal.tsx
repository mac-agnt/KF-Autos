'use client'

import { useState, useEffect, useRef } from 'react'
import { X, CheckCircle2, Phone, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { dealerInfo } from '@/data/dealer'

interface LeadModalProps {
  isOpen: boolean
  onClose: () => void
  context?: {
    page?: string
    vehicleId?: string
    vehicleTitle?: string
    vehiclePrice?: number
  }
}

export default function LeadModal({ isOpen, onClose, context }: LeadModalProps) {
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [contactMethod, setContactMethod] = useState<'phone' | 'email' | 'whatsapp'>('phone')
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState('')
  
  const modalRef = useRef<HTMLDivElement>(null)
  const firstInputRef = useRef<HTMLInputElement>(null)

  // Focus trap and keyboard handling
  useEffect(() => {
    if (isOpen) {
      // Focus first input when modal opens
      setTimeout(() => firstInputRef.current?.focus(), 100)
      
      // Lock body scroll
      document.body.style.overflow = 'hidden'
      
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose()
        }
      }
      
      document.addEventListener('keydown', handleKeyDown)
      return () => {
        document.removeEventListener('keydown', handleKeyDown)
        document.body.style.overflow = ''
      }
    }
  }, [isOpen, onClose])

  // Pre-fill message with vehicle context
  useEffect(() => {
    if (context?.vehicleTitle && !message) {
      setMessage(`I'm interested in the ${context.vehicleTitle}. Please contact me.`)
    }
  }, [context?.vehicleTitle, message])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    if (!name.trim()) {
      setError('Please enter your name')
      return
    }
    
    if (!contact.trim()) {
      setError(`Please enter your ${contactMethod === 'email' ? 'email' : 'phone number'}`)
      return
    }
    
    setIsSubmitting(true)
    
    try {
      // TODO: Replace with actual API endpoint
      await new Promise(resolve => setTimeout(resolve, 800))
      
      // Simulate successful submission
      setIsSuccess(true)
      
    } catch (err) {
      setError('Failed to submit. Please try again or call us.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    if (!isSubmitting) {
      onClose()
      // Reset form after animation
      setTimeout(() => {
        setName('')
        setContact('')
        setMessage('')
        setIsSuccess(false)
        setError('')
      }, 300)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
        onClick={handleClose}
      />
      
      {/* Modal */}
      <div 
        ref={modalRef}
        className="relative w-full sm:max-w-md bg-card border border-border rounded-t-2xl sm:rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto animate-fade-up"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between p-4 border-b border-border bg-card/95 backdrop-blur-sm z-10">
          <h2 id="modal-title" className="text-lg font-semibold text-foreground">
            {isSuccess ? 'Request sent' : 'Quick enquiry'}
          </h2>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-muted rounded-lg transition-colors press-feedback"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
        
        <div className="p-5">
          {!isSuccess ? (
            <>
              {/* Vehicle context */}
              {context?.vehicleTitle && (
                <div className="mb-5 p-3 bg-muted/50 rounded-lg border border-border">
                  <p className="text-xs text-muted-foreground mb-0.5">Enquiring about</p>
                  <p className="text-sm font-medium text-foreground">{context.vehicleTitle}</p>
                </div>
              )}
              
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Name */}
                <div>
                  <Label htmlFor="lead-name" className="text-foreground font-medium">
                    Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    ref={firstInputRef}
                    id="lead-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1.5"
                    disabled={isSubmitting}
                  />
                </div>

                {/* Contact Method Toggle */}
                <div>
                  <Label className="text-foreground font-medium mb-2 block">
                    How should we contact you? <span className="text-destructive">*</span>
                  </Label>
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    {[
                      { value: 'phone', label: 'Phone' },
                      { value: 'email', label: 'Email' },
                      { value: 'whatsapp', label: 'WhatsApp' },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setContactMethod(opt.value as typeof contactMethod)}
                        className={`py-2 px-3 text-sm font-medium rounded-lg border transition-all ${
                          contactMethod === opt.value
                            ? 'bg-primary/10 border-primary text-primary'
                            : 'bg-secondary/50 border-border text-muted-foreground hover:border-primary/30'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <Input
                    id="lead-contact"
                    type={contactMethod === 'email' ? 'email' : 'tel'}
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder={contactMethod === 'email' ? 'your@email.com' : '+353 87 123 4567'}
                    disabled={isSubmitting}
                  />
                </div>

                {/* Message */}
                <div>
                  <Label htmlFor="lead-message" className="text-foreground font-medium">
                    Message (optional)
                  </Label>
                  <textarea
                    id="lead-message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Any details or questions?"
                    className="w-full min-h-[80px] px-4 py-3 mt-1.5 rounded-lg border border-border bg-secondary/50 text-foreground placeholder:text-muted-foreground resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background transition-all"
                    disabled={isSubmitting}
                  />
                </div>

                {error && (
                  <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                    <p className="text-sm text-destructive">{error}</p>
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full h-12 text-base"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Sending...' : 'Send enquiry'}
                </Button>

                <p className="text-xs text-center text-muted-foreground">
                  We typically respond within 2 hours during business hours
                </p>
              </form>
            </>
          ) : (
            /* Success State */
            <div className="py-6 text-center">
              <div className="w-14 h-14 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-7 h-7 text-success" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">Thanks, {name}!</h3>
              <p className="text-muted-foreground mb-6">
                We&apos;ll be in touch shortly via {contactMethod}.
              </p>
              
              <div className="space-y-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Or reach us now
                </p>
                <div className="flex gap-3">
                  <Button asChild variant="outline" className="flex-1" size="sm">
                    <a href={`tel:${dealerInfo.contact.phone}`}>
                      <Phone className="w-4 h-4 mr-2" />
                      Call
                    </a>
                  </Button>
                  <Button asChild variant="outline" className="flex-1" size="sm">
                    <a href={`mailto:${dealerInfo.contact.email}`}>
                      <Mail className="w-4 h-4 mr-2" />
                      Email
                    </a>
                  </Button>
                </div>
              </div>
              
              <Button
                onClick={handleClose}
                variant="ghost"
                className="w-full mt-6"
              >
                Close
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
