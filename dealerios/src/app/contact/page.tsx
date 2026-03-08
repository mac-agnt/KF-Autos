'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Phone, Mail, MapPin, Clock, CheckCircle2 } from 'lucide-react'
import { dealerInfo } from '@/data/dealer'

export default function ContactPage() {
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    message: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => {
      setSubmitted(true)
      setLoading(false)
      setFormData({ full_name: '', email: '', phone: '', message: '' })
      setTimeout(() => setSubmitted(false), 5000)
    }, 800)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="border-b border-border section-py-sm">
        <div className="container mx-auto px-4">
          <p className="eyebrow mb-2">Get in touch</p>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">Contact</h1>
          <p className="text-muted-foreground">Questions? We&apos;re here to help.</p>
        </div>
      </section>

      <section className="section-py-sm">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
              {/* Form */}
              <Card className="lg:col-span-3">
                <CardHeader>
                  <CardTitle>Send a message</CardTitle>
                  <CardDescription>We typically respond within 2 hours.</CardDescription>
                </CardHeader>
                <CardContent>
                  {submitted ? (
                    <div className="py-10 text-center">
                      <div className="w-12 h-12 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-3">
                        <CheckCircle2 className="w-6 h-6 text-success" />
                      </div>
                      <p className="font-semibold text-foreground">Message sent</p>
                      <p className="text-sm text-muted-foreground">We&apos;ll be in touch soon.</p>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                        <Label htmlFor="full_name" className="text-foreground font-medium">Name</Label>
                        <Input id="full_name" required value={formData.full_name} onChange={(e) => setFormData({ ...formData, full_name: e.target.value })} className="mt-1.5" />
                      </div>
                      <div>
                        <Label htmlFor="email" className="text-foreground font-medium">Email</Label>
                        <Input id="email" type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="mt-1.5" />
                      </div>
                      <div>
                        <Label htmlFor="phone" className="text-foreground font-medium">Phone</Label>
                        <Input id="phone" type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="mt-1.5" />
                      </div>
                      <div>
                        <Label htmlFor="message" className="text-foreground font-medium">Message</Label>
                        <Textarea id="message" rows={4} required value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} className="mt-1.5" />
                      </div>
                      <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? 'Sending...' : 'Send message'}
                      </Button>
                    </form>
                  )}
                </CardContent>
              </Card>

              {/* Contact Info */}
              <div className="lg:col-span-2 space-y-4">
                <Card>
                  <CardContent className="pt-5 space-y-4">
                    <a href={`tel:${dealerInfo.contact.phone}`} className="flex items-start gap-3 group">
                      <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Phone className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">Phone</p>
                        <p className="text-sm text-muted-foreground group-hover:text-primary transition-colors">{dealerInfo.contact.phone}</p>
                      </div>
                    </a>
                    <a href={`mailto:${dealerInfo.contact.email}`} className="flex items-start gap-3 group">
                      <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Mail className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">Email</p>
                        <p className="text-sm text-muted-foreground group-hover:text-primary transition-colors break-all">{dealerInfo.contact.email}</p>
                      </div>
                    </a>
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                        <MapPin className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">Address</p>
                        <p className="text-sm text-muted-foreground">{dealerInfo.address.full}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-5">
                    <div className="flex items-center gap-2 mb-3">
                      <Clock className="h-4 w-4 text-primary" />
                      <h3 className="text-sm font-semibold text-foreground">Hours</h3>
                    </div>
                    <div className="space-y-1.5 text-sm">
                      <div className="flex justify-between text-muted-foreground">
                        <span>Mon – Fri</span>
                        <span className="text-foreground">9:00 – 18:00</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>Saturday</span>
                        <span className="text-foreground">9:00 – 17:00</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>Sunday</span>
                        <span className="text-foreground">10:00 – 16:00</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
