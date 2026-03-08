'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Save, Loader2, Plus, X, Upload, Trash2, ChevronLeft, ChevronRight, Check, Sparkles, RefreshCw, Eye } from 'lucide-react'
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase'
import { vehicles as staticVehicles, type Vehicle } from '@/data/inventory'
import { siteConfig } from '@/config/site.config'
import { Checkbox } from '@/components/ui/checkbox'

const fuelOptions = ['Petrol', 'Diesel', 'Hybrid', 'Electric', 'Plug-in Hybrid']
const transmissionOptions = ['Manual', 'Automatic']
const bodyTypeOptions = ['Hatchback', 'Saloon', 'SUV', 'Estate', 'Coupe', 'Van', 'MPV']
const conditionOptions = ['used', 'new']
const statusOptions = ['active', 'sold', 'reserved', 'pending']

export default function EditVehiclePage() {
  const router = useRouter()
  const params = useParams()
  const vehicleId = params.id as string

  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [stepIndex, setStepIndex] = useState(0)

  const [formData, setFormData] = useState({
    make: '',
    model: '',
    variant: '',
    year: new Date().getFullYear(),
    price: 0,
    originalPrice: 0,
    mileage: 0,
    fuel: 'Petrol',
    transmission: 'Manual',
    bodyType: 'Hatchback',
    color: '',
    doors: 4,
    seats: 5,
    engineSize: '',
    co2: 0,
    county: siteConfig.regional.defaultRegion,
    registration: '',
    nctExpiry: '',
    taxed: '',
    owners: 1,
    description: '',
    features: [] as string[],
    images: [] as string[],
    condition: 'used',
    status: 'active',
    isFeatured: false,
    isOnSale: false,
    warranty: '',
    evRangeKm: 0,
    batteryKwh: 0,
    chargeTimeAcHours: 0,
    fastCharge10to80Min: 0,
    drivetrain: '',
  })

  const [newFeature, setNewFeature] = useState('')
  const [uploadingImages, setUploadingImages] = useState(false)
  const [aiGenerating, setAiGenerating] = useState(false)
  const [aiSource, setAiSource] = useState<'ai' | 'template' | null>(null)
  const [aiWarning, setAiWarning] = useState<string | null>(null)

  const loadVehicle = useCallback(async () => {
    if (isSupabaseConfigured() && siteConfig.dataSource.inventorySource === 'supabase') {
      const client = getSupabaseClient()
      if (client) {
        const { data, error } = await client
          .from('vehicles')
          .select('*')
          .eq('id', vehicleId)
          .single()

        if (error || !data) {
          setNotFound(true)
          setIsLoading(false)
          return
        }

        const v = data as Record<string, any>
        setFormData({
          make: v.make,
          model: v.model,
          variant: v.variant || '',
          year: v.year,
          price: v.price,
          originalPrice: v.original_price || 0,
          mileage: v.mileage,
          fuel: v.fuel,
          transmission: v.transmission,
          bodyType: v.body_type,
          color: v.color || '',
          doors: v.doors,
          seats: v.seats,
          engineSize: v.engine_size || '',
          co2: v.co2 || 0,
          county: v.county || '',
          registration: v.registration || '',
          nctExpiry: v.nct_expiry || '',
          taxed: v.taxed || '',
          owners: v.owners,
          description: v.description || '',
          features: v.features || [],
          images: v.images || [],
          condition: v.condition,
          status: v.status || 'active',
          isFeatured: v.is_featured,
          isOnSale: v.is_on_sale,
          warranty: v.warranty || '',
          evRangeKm: v.ev_range_km || 0,
          batteryKwh: v.battery_kwh || 0,
          chargeTimeAcHours: v.charge_time_ac_hours || 0,
          fastCharge10to80Min: v.fast_charge_10_to_80_min || 0,
          drivetrain: v.drivetrain || '',
        })
        setIsLoading(false)
        return
      }
    }

    const vehicle = staticVehicles.find(v => v.id === vehicleId)
    if (!vehicle) {
      setNotFound(true)
      setIsLoading(false)
      return
    }

    setFormData({
      make: vehicle.make,
      model: vehicle.model,
      variant: vehicle.variant || '',
      year: vehicle.year,
      price: vehicle.price,
      originalPrice: vehicle.originalPrice || 0,
      mileage: vehicle.mileage,
      fuel: vehicle.fuel,
      transmission: vehicle.transmission,
      bodyType: vehicle.bodyType,
      color: vehicle.color || '',
      doors: vehicle.doors,
      seats: vehicle.seats,
      engineSize: vehicle.engineSize || '',
      co2: vehicle.co2 || 0,
      county: vehicle.county || '',
      registration: vehicle.registration || '',
      nctExpiry: vehicle.nctExpiry || '',
      taxed: vehicle.taxed || '',
      owners: vehicle.owners,
      description: vehicle.description || '',
      features: vehicle.features || [],
      images: vehicle.images || [],
      condition: vehicle.condition,
      status: 'active',
      isFeatured: vehicle.isFeatured || false,
      isOnSale: vehicle.isOnSale || false,
      warranty: vehicle.warranty || '',
      evRangeKm: vehicle.evRangeKm || 0,
      batteryKwh: vehicle.batteryKwh || 0,
      chargeTimeAcHours: vehicle.chargeTimeAcHours || 0,
      fastCharge10to80Min: vehicle.fastCharge10to80Min || 0,
      drivetrain: vehicle.drivetrain || '',
    })
    setIsLoading(false)
  }, [vehicleId])

  useEffect(() => {
    loadVehicle()
  }, [loadVehicle])

  function updateField(field: string, value: unknown) {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  function addFeature() {
    if (newFeature.trim()) {
      updateField('features', [...formData.features, newFeature.trim()])
      setNewFeature('')
    }
  }

  function removeFeature(index: number) {
    updateField('features', formData.features.filter((_: string, i: number) => i !== index))
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files || files.length === 0) return

    setUploadingImages(true)
    setError(null)

    try {
      if (isSupabaseConfigured()) {
        const client = getSupabaseClient()
        if (!client) {
          setError('Supabase client not available. Check your configuration.')
          setUploadingImages(false)
          return
        }

        const newImages: string[] = []
        const uploadErrors: string[] = []

        for (const file of Array.from(files)) {
          const fileName = `vehicles/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`

          const { data, error } = await client.storage
            .from('vehicle-images')
            .upload(fileName, file)

          if (error) {
            uploadErrors.push(`${file.name}: ${error.message}`)
          } else if (data) {
            const { data: urlData } = client.storage
              .from('vehicle-images')
              .getPublicUrl(data.path)

            newImages.push(urlData.publicUrl)
          }
        }

        if (newImages.length > 0) {
          updateField('images', [...formData.images, ...newImages])
        }

        if (uploadErrors.length > 0) {
          setError(`Image upload failed: ${uploadErrors.join('; ')}. Make sure 'vehicle-images' bucket exists in Supabase Storage with proper policies.`)
        }
      } else {
        const demoImages = Array.from(files).map(() => '/placeholder-car.jpg')
        updateField('images', [...formData.images, ...demoImages])
      }
    } catch (err) {
      setError(`Image upload failed: ${err instanceof Error ? err.message : String(err)}`)
    }

    setUploadingImages(false)
  }

  function removeImage(index: number) {
    updateField('images', formData.images.filter((_: string, i: number) => i !== index))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setIsSaving(true)

    if (!formData.make || !formData.model || !formData.price) {
      setError('Please fill in all required fields')
      setIsSaving(false)
      return
    }

    try {
      if (isSupabaseConfigured() && siteConfig.dataSource.inventorySource === 'supabase') {
        const client = getSupabaseClient()
        if (client) {
          const updatePayload: Record<string, any> = {
            make: formData.make,
            model: formData.model,
            variant: formData.variant || null,
            year: formData.year,
            price: formData.price,
            original_price: formData.originalPrice || null,
            mileage: formData.mileage,
            fuel: formData.fuel,
            transmission: formData.transmission,
            body_type: formData.bodyType,
            color: formData.color,
            doors: formData.doors,
            seats: formData.seats,
            engine_size: formData.engineSize || null,
            co2: formData.co2 || null,
            county: formData.county,
            registration: formData.registration,
            nct_expiry: formData.nctExpiry || null,
            taxed: formData.taxed || null,
            owners: formData.owners,
            description: formData.description,
            features: formData.features,
            images: formData.images,
            condition: formData.condition,
            status: formData.status,
            is_featured: formData.isFeatured,
            is_on_sale: formData.isOnSale,
            warranty: formData.warranty || null,
            ev_range_km: formData.evRangeKm || null,
            battery_kwh: formData.batteryKwh || null,
            charge_time_ac_hours: formData.chargeTimeAcHours || null,
            fast_charge_10_to_80_min: formData.fastCharge10to80Min || null,
            drivetrain: formData.drivetrain || null,
          }
          const { error: updateError } = await (client
            .from('vehicles') as any)
            .update(updatePayload)
            .eq('id', vehicleId)

          if (updateError) {
            setError(updateError.message)
            setIsSaving(false)
            return
          }

          router.push('/admin/vehicles')
          return
        }
      }

      alert('Vehicle updated! (Demo mode - data not persisted)')
      router.push('/admin/vehicles')
    } catch (err) {
      setError('An unexpected error occurred')
      setIsSaving(false)
    }
  }

  async function handleDelete() {
    if (!confirm('Are you sure you want to delete this vehicle? This action cannot be undone.')) {
      return
    }

    if (isSupabaseConfigured()) {
      const client = getSupabaseClient()
      if (client) {
        await client.from('vehicles').delete().eq('id', vehicleId)
      }
    }

    router.push('/admin/vehicles')
  }

  async function generateDescription() {
    setAiGenerating(true)
    setAiWarning(null)
    setError(null)
    try {
      const res = await fetch('/api/admin/generate-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          make: formData.make,
          model: formData.model,
          variant: formData.variant,
          year: formData.year,
          price: formData.price,
          originalPrice: formData.originalPrice,
          mileage: formData.mileage,
          fuel: formData.fuel,
          transmission: formData.transmission,
          bodyType: formData.bodyType,
          color: formData.color,
          doors: formData.doors,
          seats: formData.seats,
          engineSize: formData.engineSize,
          co2: formData.co2,
          owners: formData.owners,
          condition: formData.condition,
          features: formData.features,
          warranty: formData.warranty,
          evRangeKm: formData.evRangeKm,
          batteryKwh: formData.batteryKwh,
          drivetrain: formData.drivetrain,
        }),
      })
      const data = await res.json()
      if (data.error) {
        setError(data.error)
      } else {
        updateField('description', data.description)
        setAiSource(data.source)
        if (data.warning) setAiWarning(data.warning)
      }
    } catch {
      setError('Failed to generate description. Please try again.')
    }
    setAiGenerating(false)
  }

  const isElectric = formData.fuel === 'Electric' || formData.fuel === 'Plug-in Hybrid'

  const steps = useMemo(() => [
    { key: 'basic', title: 'Basic Info' },
    { key: 'specs', title: 'Specifications' },
    ...(isElectric ? [{ key: 'ev', title: 'EV Details' }] : []),
    { key: 'reg', title: 'Registration' },
    { key: 'desc', title: 'Description' },
    { key: 'images', title: 'Images' },
    { key: 'status', title: 'Status' },
    { key: 'ai', title: 'AI Caption' },
    { key: 'review', title: 'Review' },
  ], [isElectric])

  useEffect(() => {
    setStepIndex(i => Math.min(i, steps.length - 1))
  }, [steps.length])

  const isLastStep = stepIndex === steps.length - 1
  const stepKey = steps[stepIndex]?.key

  function validateCurrentStep(): string | null {
    if (stepKey === 'basic') {
      if (!formData.make.trim() || !formData.model.trim() || !formData.price) {
        return 'Please fill in Make, Model, and Price to continue.'
      }
    }
    return null
  }

  function goNext() {
    setError(null)
    const msg = validateCurrentStep()
    if (msg) { setError(msg); return }
    setStepIndex(i => Math.min(i + 1, steps.length - 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function goBack() {
    setError(null)
    setStepIndex(i => Math.max(i - 1, 0))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-pulse text-sm text-muted-foreground">Loading vehicle...</div>
      </div>
    )
  }

  if (notFound) {
    return (
      <div className="text-center py-12">
        <div className="text-lg font-semibold mb-2">Vehicle Not Found</div>
        <div className="text-[13px] text-muted-foreground mb-4">The vehicle you&apos;re looking for doesn&apos;t exist.</div>
        <Link href="/admin/vehicles">
          <button className="glass-btn glass-btn-primary">Back to Vehicles</button>
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin/vehicles" className="p-2 rounded-lg hover:bg-white/[0.06] transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="text-xl font-semibold">Edit Vehicle</div>
            <div className="text-[13px] text-muted-foreground mt-0.5">
              {formData.year} {formData.make} {formData.model}
            </div>
          </div>
        </div>
        <button onClick={handleDelete} className="glass-btn glass-btn-danger">
          <Trash2 className="w-4 h-4" />
          Delete
        </button>
      </div>

      {/* Progress bar */}
      <div className="glass-surface !rounded-2xl p-6 space-y-3">
        <div className="flex items-center justify-between text-[12px] text-muted-foreground mb-1">
          <span>Step {stepIndex + 1} of {steps.length}</span>
          <span>{steps[stepIndex]?.title}</span>
        </div>
        <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
            style={{ width: `${Math.round(((stepIndex + 1) / steps.length) * 100)}%` }}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {steps.map((s, idx) => {
            const done = idx < stepIndex
            const active = idx === stepIndex
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => { setError(null); setStepIndex(idx) }}
                className={[
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium border transition-all duration-150',
                  active
                    ? 'bg-primary/15 border-primary/30 text-primary'
                    : done
                      ? 'bg-white/[0.04] border-white/[0.08] text-foreground'
                      : 'bg-transparent border-white/[0.06] text-muted-foreground hover:text-foreground hover:border-white/[0.12]',
                ].join(' ')}
              >
                {done && <Check className="w-3 h-3" />}
                {s.title}
              </button>
            )
          })}
        </div>
      </div>

      {/* Step content */}
      <form
        onSubmit={handleSubmit}
        onKeyDown={(e) => {
          const tag = (e.target as HTMLElement)?.tagName
          if (e.key === 'Enter' && tag !== 'TEXTAREA' && !isLastStep) {
            const id = (e.target as HTMLInputElement)?.id
            if (id !== 'newFeature') { e.preventDefault(); goNext() }
          }
        }}
        className="space-y-6"
      >
        {stepKey === 'basic' && (
          <div className="glass-surface !rounded-2xl p-7 space-y-6">
            <div className="text-[16px] font-semibold">Basic Information</div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FieldGroup label="Make *">
                <input className="glass-input-lg" placeholder="e.g. Toyota" value={formData.make} onChange={e => updateField('make', e.target.value)} required />
              </FieldGroup>
              <FieldGroup label="Model *">
                <input className="glass-input-lg" placeholder="e.g. Corolla" value={formData.model} onChange={e => updateField('model', e.target.value)} required />
              </FieldGroup>
              <FieldGroup label="Variant">
                <input className="glass-input-lg" placeholder="e.g. 1.8 Hybrid Luna" value={formData.variant} onChange={e => updateField('variant', e.target.value)} />
              </FieldGroup>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <FieldGroup label="Year *">
                <input className="glass-input-lg" type="number" min={1990} max={new Date().getFullYear() + 1} value={formData.year} onChange={e => updateField('year', parseInt(e.target.value))} required />
              </FieldGroup>
              <FieldGroup label="Price (€) *">
                <input className="glass-input-lg" type="number" min={0} value={formData.price || ''} onChange={e => updateField('price', parseInt(e.target.value) || 0)} required />
              </FieldGroup>
              <FieldGroup label="Original Price (€)">
                <input className="glass-input-lg" type="number" min={0} placeholder="Sale items" value={formData.originalPrice || ''} onChange={e => updateField('originalPrice', parseInt(e.target.value) || 0)} />
              </FieldGroup>
              <FieldGroup label="Mileage (km)">
                <input className="glass-input-lg" type="number" min={0} value={formData.mileage || ''} onChange={e => updateField('mileage', parseInt(e.target.value) || 0)} />
              </FieldGroup>
            </div>
          </div>
        )}

        {stepKey === 'specs' && (
          <div className="glass-surface !rounded-2xl p-7 space-y-6">
            <div className="text-[16px] font-semibold">Specifications</div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <FieldGroup label="Fuel Type">
                <select className="glass-select-lg w-full" value={formData.fuel} onChange={e => updateField('fuel', e.target.value)}>
                  {fuelOptions.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </FieldGroup>
              <FieldGroup label="Transmission">
                <select className="glass-select-lg w-full" value={formData.transmission} onChange={e => updateField('transmission', e.target.value)}>
                  {transmissionOptions.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </FieldGroup>
              <FieldGroup label="Body Type">
                <select className="glass-select-lg w-full" value={formData.bodyType} onChange={e => updateField('bodyType', e.target.value)}>
                  {bodyTypeOptions.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </FieldGroup>
              <FieldGroup label="Color">
                <input className="glass-input-lg" placeholder="e.g. Silver Metallic" value={formData.color} onChange={e => updateField('color', e.target.value)} />
              </FieldGroup>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-4">
              <FieldGroup label="Doors">
                <input className="glass-input-lg" type="number" min={2} max={5} value={formData.doors} onChange={e => updateField('doors', parseInt(e.target.value))} />
              </FieldGroup>
              <FieldGroup label="Seats">
                <input className="glass-input-lg" type="number" min={2} max={9} value={formData.seats} onChange={e => updateField('seats', parseInt(e.target.value))} />
              </FieldGroup>
              <FieldGroup label="Engine Size">
                <input className="glass-input-lg" placeholder="e.g. 1.8L" value={formData.engineSize} onChange={e => updateField('engineSize', e.target.value)} />
              </FieldGroup>
              <FieldGroup label="CO2 (g/km)">
                <input className="glass-input-lg" type="number" min={0} value={formData.co2 || ''} onChange={e => updateField('co2', parseInt(e.target.value) || 0)} />
              </FieldGroup>
              <FieldGroup label="Owners">
                <input className="glass-input-lg" type="number" min={0} value={formData.owners} onChange={e => updateField('owners', parseInt(e.target.value))} />
              </FieldGroup>
            </div>
          </div>
        )}

        {stepKey === 'ev' && isElectric && (
          <div className="glass-surface !rounded-2xl p-7 space-y-6">
            <div className="text-[16px] font-semibold flex items-center gap-2">⚡ Electric Vehicle Details</div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <FieldGroup label="Range (km)">
                <input className="glass-input-lg" type="number" min={0} value={formData.evRangeKm || ''} onChange={e => updateField('evRangeKm', parseInt(e.target.value) || 0)} />
              </FieldGroup>
              <FieldGroup label="Battery (kWh)">
                <input className="glass-input-lg" type="number" min={0} step={0.1} value={formData.batteryKwh || ''} onChange={e => updateField('batteryKwh', parseFloat(e.target.value) || 0)} />
              </FieldGroup>
              <FieldGroup label="AC Charge (hours)">
                <input className="glass-input-lg" type="number" min={0} step={0.5} value={formData.chargeTimeAcHours || ''} onChange={e => updateField('chargeTimeAcHours', parseFloat(e.target.value) || 0)} />
              </FieldGroup>
              <FieldGroup label="Fast Charge (min)">
                <input className="glass-input-lg" type="number" min={0} value={formData.fastCharge10to80Min || ''} onChange={e => updateField('fastCharge10to80Min', parseInt(e.target.value) || 0)} />
              </FieldGroup>
            </div>

            <FieldGroup label="Drivetrain">
              <input className="glass-input-lg" placeholder="e.g. Rear-Wheel Drive" value={formData.drivetrain} onChange={e => updateField('drivetrain', e.target.value)} />
            </FieldGroup>
          </div>
        )}

        {stepKey === 'reg' && (
          <div className="glass-surface !rounded-2xl p-7 space-y-6">
            <div className="text-[16px] font-semibold">Registration & Documentation</div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <FieldGroup label="Registration">
                <input className="glass-input-lg" value={formData.registration} onChange={e => updateField('registration', e.target.value)} />
              </FieldGroup>
              <FieldGroup label="County">
                <input className="glass-input-lg" value={formData.county} onChange={e => updateField('county', e.target.value)} />
              </FieldGroup>
              <FieldGroup label="NCT Expiry">
                <input className="glass-input-lg" value={formData.nctExpiry} onChange={e => updateField('nctExpiry', e.target.value)} />
              </FieldGroup>
              <FieldGroup label="Tax Until">
                <input className="glass-input-lg" value={formData.taxed} onChange={e => updateField('taxed', e.target.value)} />
              </FieldGroup>
            </div>

            <FieldGroup label="Warranty">
              <input className="glass-input-lg" value={formData.warranty} onChange={e => updateField('warranty', e.target.value)} />
            </FieldGroup>
          </div>
        )}

        {stepKey === 'desc' && (
          <div className="glass-surface !rounded-2xl p-7 space-y-6">
            <div className="text-[16px] font-semibold">Description & Features</div>

            <FieldGroup label="Description">
              <textarea
                rows={6}
                value={formData.description}
                onChange={e => updateField('description', e.target.value)}
                className="glass-input-lg !h-auto py-3 resize-none"
              />
            </FieldGroup>

            <div className="space-y-2">
              <div className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted-foreground">Features</div>
              <div className="flex gap-2">
                <input
                  id="newFeature"
                  className="glass-input-lg"
                  placeholder="Add a feature..."
                  value={newFeature}
                  onChange={e => setNewFeature(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addFeature() } }}
                />
                <button type="button" onClick={addFeature} className="glass-btn glass-btn-primary shrink-0">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              {formData.features.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {formData.features.map((f, i) => (
                    <span key={i} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/[0.06] border border-white/[0.08] rounded-full text-[12px]">
                      {f}
                      <button type="button" onClick={() => removeFeature(i)} className="hover:text-red-400 transition-colors">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {stepKey === 'images' && (
          <div className="glass-surface !rounded-2xl p-7 space-y-6">
            <div className="text-[16px] font-semibold">Images</div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {formData.images.map((img, i) => (
                <div key={i} className="relative aspect-video rounded-xl overflow-hidden bg-white/[0.04] border border-white/[0.08]">
                  <img src={img} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute top-1.5 right-1.5 p-1 bg-black/60 rounded-full hover:bg-black/80 transition-colors"
                  >
                    <X className="w-3.5 h-3.5 text-white" />
                  </button>
                </div>
              ))}

              <label className="aspect-video rounded-xl border-2 border-dashed border-white/[0.1] hover:border-primary/40 cursor-pointer flex flex-col items-center justify-center gap-1.5 transition-colors">
                <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" disabled={uploadingImages} />
                {uploadingImages ? (
                  <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                ) : (
                  <>
                    <Upload className="w-5 h-5 text-muted-foreground" />
                    <span className="text-[12px] text-muted-foreground">Upload</span>
                  </>
                )}
              </label>
            </div>
          </div>
        )}

        {stepKey === 'status' && (
          <div className="glass-surface !rounded-2xl p-7 space-y-6">
            <div className="text-[16px] font-semibold">Status & Settings</div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FieldGroup label="Condition">
                <select className="glass-select-lg w-full" value={formData.condition} onChange={e => updateField('condition', e.target.value)}>
                  {conditionOptions.map(o => <option key={o} value={o}>{o === 'new' ? 'New' : 'Used'}</option>)}
                </select>
              </FieldGroup>
              <FieldGroup label="Status">
                <select className="glass-select-lg w-full" value={formData.status} onChange={e => updateField('status', e.target.value)}>
                  {statusOptions.map(o => <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>)}
                </select>
              </FieldGroup>
            </div>

            <div className="flex flex-wrap gap-5 pt-1">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <Checkbox checked={formData.isFeatured} onCheckedChange={c => updateField('isFeatured', c)} />
                <span className="text-[13px]">Featured Vehicle</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <Checkbox checked={formData.isOnSale} onCheckedChange={c => updateField('isOnSale', c)} />
                <span className="text-[13px]">On Sale</span>
              </label>
            </div>
          </div>
        )}

        {stepKey === 'ai' && (
          <div className="glass-surface !rounded-2xl p-7 space-y-6">
            <div className="text-[16px] font-semibold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              AI Description Generator
            </div>
            <p className="text-[13px] text-muted-foreground leading-relaxed">
              Generate a professional dealership description using AI. The description is based on all the details you&apos;ve entered. You can edit the result or regenerate it.
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={generateDescription}
                disabled={aiGenerating}
                className="glass-btn glass-btn-primary"
              >
                {aiGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating...
                  </>
                ) : formData.description ? (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    Regenerate Description
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Description
                  </>
                )}
              </button>
              {aiSource && (
                <span className={`text-[11px] px-2 py-0.5 rounded-full ${aiSource === 'ai' ? 'bg-primary/15 text-primary' : 'bg-yellow-500/15 text-yellow-400'}`}>
                  {aiSource === 'ai' ? 'AI Generated' : 'Template'}
                </span>
              )}
            </div>

            {aiWarning && (
              <div className="text-[12px] text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 rounded-xl px-4 py-2">
                {aiWarning}
              </div>
            )}

            <FieldGroup label="Description Preview (editable)">
              <textarea
                rows={10}
                placeholder="Click the button above to generate a description, or type one manually..."
                value={formData.description}
                onChange={e => updateField('description', e.target.value)}
                className="glass-input-lg !h-auto py-3 resize-none"
              />
            </FieldGroup>
          </div>
        )}

        {stepKey === 'review' && (
          <div className="space-y-4">
            <div className="glass-surface !rounded-2xl p-7 space-y-6">
              <div className="text-[16px] font-semibold flex items-center gap-2">
                <Eye className="w-5 h-5 text-primary" />
                Review & Save
              </div>
              <p className="text-[13px] text-muted-foreground">
                Review all details before saving. Click any step pill above to go back and edit.
              </p>
            </div>

            <div className="glass-surface !rounded-2xl p-7 space-y-4">
              <div className="text-[14px] font-semibold text-muted-foreground uppercase tracking-wider">Basic Info</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-2 text-[13px]">
                <ReviewItem label="Make" value={formData.make} />
                <ReviewItem label="Model" value={formData.model} />
                <ReviewItem label="Variant" value={formData.variant || '—'} />
                <ReviewItem label="Year" value={String(formData.year)} />
                <ReviewItem label="Price" value={`€${formData.price.toLocaleString()}`} />
                {formData.originalPrice > 0 && <ReviewItem label="Was" value={`€${formData.originalPrice.toLocaleString()}`} />}
                <ReviewItem label="Mileage" value={`${formData.mileage.toLocaleString()} km`} />
                <ReviewItem label="Condition" value={formData.condition === 'new' ? 'New' : 'Used'} />
              </div>
            </div>

            <div className="glass-surface !rounded-2xl p-7 space-y-4">
              <div className="text-[14px] font-semibold text-muted-foreground uppercase tracking-wider">Specifications</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-2 text-[13px]">
                <ReviewItem label="Fuel" value={formData.fuel} />
                <ReviewItem label="Transmission" value={formData.transmission} />
                <ReviewItem label="Body Type" value={formData.bodyType} />
                <ReviewItem label="Color" value={formData.color || '—'} />
                <ReviewItem label="Doors" value={String(formData.doors)} />
                <ReviewItem label="Seats" value={String(formData.seats)} />
                <ReviewItem label="Engine" value={formData.engineSize || '—'} />
                <ReviewItem label="CO2" value={formData.co2 ? `${formData.co2} g/km` : '—'} />
                <ReviewItem label="Owners" value={String(formData.owners)} />
              </div>
            </div>

            {isElectric && (
              <div className="glass-surface !rounded-2xl p-7 space-y-4">
                <div className="text-[14px] font-semibold text-muted-foreground uppercase tracking-wider">EV Details</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-2 text-[13px]">
                  <ReviewItem label="Range" value={formData.evRangeKm ? `${formData.evRangeKm} km` : '—'} />
                  <ReviewItem label="Battery" value={formData.batteryKwh ? `${formData.batteryKwh} kWh` : '—'} />
                  <ReviewItem label="Drivetrain" value={formData.drivetrain || '—'} />
                </div>
              </div>
            )}

            <div className="glass-surface !rounded-2xl p-7 space-y-4">
              <div className="text-[14px] font-semibold text-muted-foreground uppercase tracking-wider">Registration</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-2 text-[13px]">
                <ReviewItem label="Registration" value={formData.registration || '—'} />
                <ReviewItem label="County" value={formData.county || '—'} />
                <ReviewItem label="NCT Expiry" value={formData.nctExpiry || '—'} />
                <ReviewItem label="Tax Until" value={formData.taxed || '—'} />
                <ReviewItem label="Warranty" value={formData.warranty || '—'} />
              </div>
            </div>

            <div className="glass-surface !rounded-2xl p-7 space-y-4">
              <div className="text-[14px] font-semibold text-muted-foreground uppercase tracking-wider">Description</div>
              <textarea
                rows={8}
                placeholder="Edit the listing description..."
                value={formData.description}
                onChange={e => updateField('description', e.target.value)}
                className="glass-input-lg !h-auto py-3 resize-none"
              />
              <div className="text-[11px] text-muted-foreground">
                Tip: You can still go back to the AI step and regenerate if needed.
              </div>
            </div>

            {formData.features.length > 0 && (
              <div className="glass-surface !rounded-2xl p-7 space-y-4">
                <div className="text-[14px] font-semibold text-muted-foreground uppercase tracking-wider">Features</div>
                <div className="flex flex-wrap gap-1.5">
                  {formData.features.map((f, i) => (
                    <span key={i} className="px-2.5 py-1 bg-white/[0.06] border border-white/[0.08] rounded-full text-[12px]">
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {formData.images.length > 0 && (
              <div className="glass-surface !rounded-2xl p-7 space-y-4">
                <div className="text-[14px] font-semibold text-muted-foreground uppercase tracking-wider">Images ({formData.images.length})</div>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {formData.images.map((img, i) => (
                    <div key={i} className="aspect-video rounded-lg overflow-hidden bg-white/[0.04] border border-white/[0.08]">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="glass-surface !rounded-2xl p-7 space-y-4">
              <div className="text-[14px] font-semibold text-muted-foreground uppercase tracking-wider">Status & Settings</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-2 text-[13px]">
                <ReviewItem label="Status" value={formData.status.charAt(0).toUpperCase() + formData.status.slice(1)} />
                <ReviewItem label="Featured" value={formData.isFeatured ? 'Yes' : 'No'} />
                <ReviewItem label="On Sale" value={formData.isOnSale ? 'Yes' : 'No'} />
              </div>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="glass-surface !rounded-xl !bg-red-500/10 !border-red-500/20 p-4 text-[13px] text-red-400">
            {error}
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between gap-3 pb-4">
          <div className="flex items-center gap-2">
            <Link href="/admin/vehicles">
              <button type="button" className="glass-btn">Cancel</button>
            </Link>
            {stepIndex > 0 && (
              <button type="button" onClick={goBack} className="glass-btn" disabled={isSaving}>
                <ChevronLeft className="w-4 h-4" />
                Back
              </button>
            )}
          </div>

          {!isLastStep ? (
            <button type="button" onClick={goNext} className="glass-btn glass-btn-primary" disabled={isSaving}>
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button type="submit" className="glass-btn glass-btn-primary" disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save Changes
                </>
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  )
}

function FieldGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted-foreground">{label}</div>
      {children}
    </div>
  )
}

function ReviewItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-0.5">
      <div className="text-[11px] text-muted-foreground uppercase tracking-wider">{label}</div>
      <div className="font-medium">{value}</div>
    </div>
  )
}
