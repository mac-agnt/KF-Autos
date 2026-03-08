'use client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import PhotoUploader from '@/components/tradein/PhotoUploader'
import type { TradeInCondition } from '@/components/tradein/StepOneBasics'

export type PreferredDay = 'today' | 'tomorrow' | 'week'
export type PreferredTime = 'am' | 'pm' | 'evening'

interface UploadItem {
  url: string
  name: string
}

interface StepTwoDetailsProps {
  registration: string
  mileage: string
  condition: TradeInCondition
  photos: UploadItem[]
  uploadingPhotos: boolean
  name: string
  phone: string
  preferredDay: PreferredDay
  preferredTime: PreferredTime
  onUpload: (files: FileList) => Promise<void>
  onRemovePhoto: (index: number) => void
  onNameChange: (value: string) => void
  onPhoneChange: (value: string) => void
  onPreferredDayChange: (value: PreferredDay) => void
  onPreferredTimeChange: (value: PreferredTime) => void
}

export default function StepTwoDetails({
  photos,
  uploadingPhotos,
  name,
  phone,
  preferredDay,
  preferredTime,
  onUpload,
  onRemovePhoto,
  onNameChange,
  onPhoneChange,
  onPreferredDayChange,
  onPreferredTimeChange,
}: StepTwoDetailsProps) {
  return (
    <div className="rounded-2xl border border-border bg-card/70 p-5 md:p-6 space-y-4">
      <div>
        <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground mb-1">Step 2 of 2</p>
        <h2 className="text-xl font-semibold text-foreground">Contact & follow-up</h2>
      </div>

      <PhotoUploader photos={photos} uploading={uploadingPhotos} onUpload={onUpload} onRemove={onRemovePhoto} />

      <div className="space-y-3">
        <div>
          <Label htmlFor="tradein-name">Name</Label>
          <Input id="tradein-name" value={name} onChange={(event) => onNameChange(event.target.value)} className="mt-1" />
        </div>
        <div>
          <Label htmlFor="tradein-phone">Phone</Label>
          <Input id="tradein-phone" type="tel" value={phone} onChange={(event) => onPhoneChange(event.target.value)} className="mt-1" />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <Label>Preferred day</Label>
          <div className="mt-1 grid grid-cols-3 gap-2">
            {[
              { value: 'today', label: 'Today' },
              { value: 'tomorrow', label: 'Tomorrow' },
              { value: 'week', label: 'This week' },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => onPreferredDayChange(item.value as PreferredDay)}
                className={`h-10 rounded-lg border text-xs font-medium ${
                  preferredDay === item.value
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border text-muted-foreground'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <Label>Preferred time</Label>
          <div className="mt-1 grid grid-cols-3 gap-2">
            {[
              { value: 'am', label: 'AM' },
              { value: 'pm', label: 'PM' },
              { value: 'evening', label: 'Evening' },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => onPreferredTimeChange(item.value as PreferredTime)}
                className={`h-10 rounded-lg border text-xs font-medium ${
                  preferredTime === item.value
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border text-muted-foreground'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
