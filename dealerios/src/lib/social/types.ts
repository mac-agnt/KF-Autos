export type Platform = 'x' | 'facebook' | 'linkedin' | 'instagram'

export type SocialVariant = {
  id: string
  imageUrl: string
  label: string
}

export type PlatformCaption = {
  platform: Platform
  text: string
}

export type SocialDraft = {
  id: string
  vehicleId: string
  vehicleUrl: string
  originalImageUrl: string
  variants: SocialVariant[]
  selectedVariantId?: string
  captions: PlatformCaption[]
  status: 'draft' | 'ready' | 'published' | 'scheduled'
  scheduledFor?: string
}

export type SocialPostPayload = {
  platform: Platform
  caption: string
  imageUrl: string
  vehicleUrl: string
}

export type SocialSchedulePayload = SocialPostPayload & {
  scheduledFor: string
}
