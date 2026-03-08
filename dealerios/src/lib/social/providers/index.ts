import type { Platform } from '@/lib/social/types'
import { xProvider } from '@/lib/social/providers/x'
import { facebookProvider } from '@/lib/social/providers/facebook'
import { linkedinProvider } from '@/lib/social/providers/linkedin'
import { instagramProvider } from '@/lib/social/providers/instagram'

export const socialProviders = {
  x: xProvider,
  facebook: facebookProvider,
  linkedin: linkedinProvider,
  instagram: instagramProvider,
}

export function getProvider(platform: Platform) {
  return socialProviders[platform]
}
