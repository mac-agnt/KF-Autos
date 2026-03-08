/**
 * Dealer Information - Central Data Source
 * 
 * This file provides dealer information from the centralized site config.
 * For Supabase-connected instances, this data can be overridden from the database.
 * 
 * IMPORTANT: For customization, edit /src/config/site.config.ts instead of this file.
 */

import { siteConfig } from '@/config/site.config'

// Export DealerProfile type for use in components
export type { DealerProfile } from '@/types/dealer'

// Single source of truth for dealer information
// Derived from site.config.ts for centralized management
export const dealerInfo = {
  name: siteConfig.dealership.name,
  tagline: siteConfig.dealership.tagline,
  
  contact: {
    phone: siteConfig.contact.phone,
    email: siteConfig.contact.email,
    whatsapp: siteConfig.contact.whatsapp,
  },
  
  address: {
    street: siteConfig.address.street,
    area: siteConfig.address.area,
    city: siteConfig.address.city,
    county: siteConfig.address.county,
    eircode: siteConfig.address.postcode,
    full: siteConfig.address.full,
  },
  
  hours: {
    weekday: siteConfig.hours.weekday,
    saturday: siteConfig.hours.saturday,
    sunday: siteConfig.hours.sunday,
  },
  
  social: {
    facebook: siteConfig.social.facebook,
    instagram: siteConfig.social.instagram,
    twitter: siteConfig.social.twitter,
  },
  
  about: {
    description: siteConfig.about.description,
    specialties: siteConfig.about.specialties,
  },
  
  services: siteConfig.services,
}

// DealerProfile-compatible object for components
export const dealerProfile = {
  name: siteConfig.dealership.name,
  tradingName: siteConfig.dealership.tradingName,
  tagline: siteConfig.dealership.tagline,
  phone: siteConfig.contact.phone,
  email: siteConfig.contact.email,
}

/**
 * Helper to get years of experience
 */
export const getYearsExperience = (): number => {
  const currentYear = new Date().getFullYear()
  return currentYear - siteConfig.dealership.establishedYear
}

/**
 * Format currency based on regional settings
 */
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat(siteConfig.regional.locale, {
    style: 'currency',
    currency: siteConfig.regional.currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

/**
 * Format distance with correct unit
 */
export const formatDistance = (value: number): string => {
  const formatted = new Intl.NumberFormat(siteConfig.regional.locale).format(value)
  return `${formatted} ${siteConfig.regional.distanceUnit}`
}
