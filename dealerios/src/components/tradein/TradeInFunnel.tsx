'use client'

import { useMemo, useState } from 'react'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatEUR } from '@/lib/format'
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase'
import StepOneBasics, { type TradeInCondition } from '@/components/tradein/StepOneBasics'
import RangePreview from '@/components/tradein/RangePreview'
import StepTwoDetails, { type PreferredDay, type PreferredTime } from '@/components/tradein/StepTwoDetails'
import BookingNextStep from '@/components/tradein/BookingNextStep'

interface UploadItem {
  url: string
  name: string
}

function parseYearFromReg(reg: string): number | null {
  const normalized = reg.toUpperCase().replace(/\s/g, '')
  const match = normalized.match(/^(\d{2})(\d?)-?[A-Z]{1,2}-?\d+/)
  if (!match) return null
  const yy = parseInt(match[1], 10)
  if (Number.isNaN(yy)) return null
  return 2000 + yy
}

function roundDown250(value: number) {
  return Math.floor(value / 250) * 250
}

function roundUp250(value: number) {
  return Math.ceil(value / 250) * 250
}

function estimateRange(registration: string, mileage: number, condition: TradeInCondition) {
  const year = parseYearFromReg(registration)
  let minBand = 3000
  let maxBand = 18000

  if (year && year >= 2023) {
    minBand = 18000
    maxBand = 35000
  } else if (year && year >= 2021) {
    minBand = 12000
    maxBand = 28000
  } else if (year && year >= 2019) {
    minBand = 8000
    maxBand = 20000
  } else if (year && year >= 2016) {
    minBand = 4000
    maxBand = 14000
  }

  const mid = (minBand + maxBand) / 2
  let adjusted = mid

  if (mileage < 30000) adjusted *= 1.1
  else if (mileage >= 70000 && mileage <= 120000) adjusted *= 0.88
  else if (mileage > 120000) adjusted *= 0.78

  if (condition === 'excellent') adjusted *= 1.06
  if (condition === 'fair') adjusted *= 0.9

  return {
    low: roundDown250(adjusted * 0.92),
    high: roundUp250(adjusted * 1.06),
  }
}

export default function TradeInFunnel() {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [registration, setRegistration] = useState('')
  const [mileage, setMileage] = useState('')
  const [condition, setCondition] = useState<TradeInCondition>('good')

  const [photos, setPhotos] = useState<UploadItem[]>([])
  const [uploadingPhotos, setUploadingPhotos] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [preferredDay, setPreferredDay] = useState<PreferredDay>('today')
  const [preferredTime, setPreferredTime] = useState<PreferredTime>('am')
  const [showNoPhotoPrompt, setShowNoPhotoPrompt] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [leadId, setLeadId] = useState<string | null>(null)

  const mileageNumber = parseInt(mileage || '0', 10)
  const isStepOneValid = registration.trim().length > 3 && mileageNumber > 0

  const range = useMemo(() => {
    if (!isStepOneValid) return null
    return estimateRange(registration, mileageNumber, condition)
  }, [condition, isStepOneValid, mileageNumber, registration])

  async function uploadPhotos(files: FileList) {
    const incoming = Array.from(files).slice(0, Math.max(0, 6 - photos.length))
    if (incoming.length === 0) return
    setUploadingPhotos(true)
    try {
      const uploaded: UploadItem[] = []

      for (const file of incoming) {
        if (file.size > 6 * 1024 * 1024) continue
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) continue

        if (isSupabaseConfigured()) {
          const client = getSupabaseClient()
          if (client) {
            const path = `tradein/${Date.now()}-${file.name}`
            const { data, error: uploadError } = await client.storage.from('vehicle-images').upload(path, file)
            if (uploadError || !data) continue
            const { data: publicUrlData } = client.storage.from('vehicle-images').getPublicUrl(data.path)
            uploaded.push({ url: publicUrlData.publicUrl, name: file.name })
          }
        } else {
          uploaded.push({ url: '/placeholder-car.jpg', name: file.name })
        }
      }

      setPhotos((current) => [...current, ...uploaded].slice(0, 6))
    } finally {
      setUploadingPhotos(false)
    }
  }

  async function submitLead() {
    if (!range) return
    if (!name.trim() || !phone.trim()) {
      setError('Please enter name and phone.')
      return
    }
    if (photos.length === 0 && !showNoPhotoPrompt) {
      setShowNoPhotoPrompt(true)
      return
    }

    setError('')
    setIsSubmitting(true)
    try {
      const response = await fetch('/api/tradein-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reg: registration.trim().toUpperCase(),
          mileage: mileageNumber,
          condition,
          estimateLow: range.low,
          estimateHigh: range.high,
          name: name.trim(),
          phone: phone.trim(),
          preferredWindow: {
            day: preferredDay,
            time: preferredTime,
          },
          photoUrls: photos.map((item) => item.url),
          source: 'sell_your_car',
        }),
      })
      if (!response.ok) throw new Error('Failed to submit')
      const data = await response.json()
      setLeadId(data.leadId || null)
      setStep(3)
    } catch (submitError) {
      console.error(submitError)
      setError('Unable to submit right now. Please call us instead.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 md:py-16">
      {step !== 3 && (
        <>
          <StepOneBasics
            registration={registration}
            mileage={mileage}
            condition={condition}
            onRegistrationChange={setRegistration}
            onMileageChange={setMileage}
            onConditionChange={setCondition}
          />

          {range && (
            <div className="mt-4">
              <RangePreview low={range.low} high={range.high} />
              {step === 1 && (
                <div className="mt-3 flex justify-end">
                  <Button onClick={() => setStep(2)}>
                    Continue
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="mt-4 space-y-3">
              <StepTwoDetails
                registration={registration}
                mileage={mileage}
                condition={condition}
                photos={photos}
                uploadingPhotos={uploadingPhotos}
                name={name}
                phone={phone}
                preferredDay={preferredDay}
                preferredTime={preferredTime}
                onUpload={uploadPhotos}
                onRemovePhoto={(index) => setPhotos((current) => current.filter((_, i) => i !== index))}
                onNameChange={setName}
                onPhoneChange={setPhone}
                onPreferredDayChange={setPreferredDay}
                onPreferredTimeChange={setPreferredTime}
              />

              {showNoPhotoPrompt && (
                <p className="text-xs text-muted-foreground">
                  Photos help us give a tighter valuation. You can still submit now.
                </p>
              )}
              {error && <p className="text-sm text-destructive">{error}</p>}

              <Button onClick={submitLead} disabled={isSubmitting || !range} className="w-full h-12">
                {isSubmitting ? 'Submitting...' : 'Get my valuation'}
              </Button>
            </div>
          )}
        </>
      )}

      {step === 3 && range && (
        <div className="rounded-2xl border border-border bg-card/70 p-5 md:p-6">
          <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center mb-3">
            <CheckCircle2 className="w-6 h-6 text-success" />
          </div>
          <h2 className="text-xl font-semibold text-foreground">Received. We&apos;ll reply within 2 hours.</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {registration.toUpperCase()} · {mileageNumber.toLocaleString('en-IE')} km · {condition}
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Ballpark range: <span className="text-foreground font-medium">{formatEUR(range.low)} - {formatEUR(range.high)}</span>
          </p>

          {leadId && <BookingNextStep leadId={leadId} registration={registration.toUpperCase()} />}
        </div>
      )}
    </div>
  )
}
