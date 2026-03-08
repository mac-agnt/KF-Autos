/**
 * =============================================================================
 * SITE CONFIGURATION - CAR DEALERSHIP TEMPLATE
 * =============================================================================
 * 
 * This is the SINGLE SOURCE OF TRUTH for customizing this dealership template.
 * When cloning this repository for a new client, modify this file FIRST.
 * 
 * Instructions:
 * 1. Copy this repository for your new client
 * 2. Update all values below to match the dealership's branding
 * 3. Set up environment variables (see .env.example)
 * 4. Replace placeholder images in /public folder
 * 5. Configure Supabase database with the dealership's data
 * 
 * =============================================================================
 */

export const siteConfig = {
  // =========================================================================
  // DEALERSHIP IDENTITY
  // =========================================================================
  dealership: {
    /** Official business name */
    name: "Premier Motors Dublin",
    
    /** Trading name (if different from legal name) */
    tradingName: "Premier Motors Dublin",
    
    /** Tagline/slogan displayed in hero sections */
    tagline: "Ireland's Trusted Car Dealer Since 1995",
    
    /** Short description for meta tags and about sections */
    description: "Dublin's trusted dealership since 1995. Quality vehicles, transparent pricing, flexible finance.",
    
    /** Year the dealership was established (used in "X years experience" text) */
    establishedYear: 1995,
    
    /** Business registration number (optional) */
    registrationNumber: "",
  },

  // =========================================================================
  // CONTACT INFORMATION
  // =========================================================================
  contact: {
    /** Main sales phone number */
    phone: "+353 1 234 5678",
    
    /** Sales email address */
    email: "sales@premiermotors.ie",
    
    /** WhatsApp number for direct chat (with country code) */
    whatsapp: "+353 87 123 4567",
    
    /** Website URL */
    website: "https://premiermotors.ie",
  },

  // =========================================================================
  // ADDRESS
  // =========================================================================
  address: {
    street: "123 Main Street",
    area: "Sandyford",
    city: "Dublin",
    county: "Co. Dublin",
    postcode: "D18 X2Y3", // Eircode for Ireland, postcode for others
    country: "Ireland",
    
    /** Formatted full address for display */
    get full() {
      return `${this.street}, ${this.area}, ${this.city}, ${this.postcode}`
    },
    
    /** Google Maps embed URL (get from Google Maps > Share > Embed) */
    mapsEmbedUrl: "",
    
    /** Google Maps link for "Get Directions" */
    mapsLink: "",
  },

  // =========================================================================
  // OPENING HOURS
  // =========================================================================
  hours: {
    weekday: "Monday - Friday: 9:00 AM - 6:00 PM",
    saturday: "Saturday: 9:00 AM - 5:00 PM",
    sunday: "Sunday: 10:00 AM - 4:00 PM",
    
    /** Holiday/special hours notice (optional) */
    specialNotice: "",
  },

  // =========================================================================
  // SOCIAL MEDIA LINKS
  // =========================================================================
  social: {
    facebook: "https://facebook.com/premiermotorsdublin",
    instagram: "https://instagram.com/premiermotorsdublin",
    twitter: "https://twitter.com/premiermotorsie",
    linkedin: "",
    youtube: "",
    tiktok: "",
  },

  // =========================================================================
  // BRANDING & THEME
  // =========================================================================
  branding: {
    /** Logo file path (place in /public folder) */
    logoPath: "/logo-placeholder.svg",
    
    /** Favicon path */
    faviconPath: "/favicon.ico",
    
    /** 
     * Primary brand color in HSL format
     * Default: Antique Bronze (32 45% 48%)
     * Format: "hue saturation% lightness%"
     */
    primaryColor: "32 45% 48%",
    
    /**
     * Theme preset - affects overall color scheme
     * Options: 'dark-bronze' | 'dark-blue' | 'dark-emerald' | 'light-classic'
     */
    themePreset: "dark-bronze" as const,
  },

  // =========================================================================
  // SERVICES OFFERED
  // =========================================================================
  services: [
    "New & Used Car Sales",
    "Part Exchange",
    "Finance Arranged",
    "Trade-Ins Welcome",
    "Nationwide Delivery",
    "Full Service History",
    "NCT Prepared",
    "AA Approved",
  ],

  // =========================================================================
  // ABOUT / SPECIALTIES
  // =========================================================================
  about: {
    /** Longer description for About page */
    description: "Premier Motors Dublin is a family-run dealership serving the Irish market for over 25 years. We specialize in quality used and new vehicles, offering competitive pricing, flexible finance options, and comprehensive after-sales service.",
    
    /** Key selling points */
    specialties: [
      "Premium Used Cars",
      "New Car Sales",
      "Part Exchange Welcome",
      "Flexible Finance Options",
      "Full Service & NCT",
      "Warranty Available",
    ],
  },

  // =========================================================================
  // REGIONAL SETTINGS
  // =========================================================================
  regional: {
    /** Currency code (EUR, GBP, USD, etc.) */
    currency: "EUR",
    
    /** Currency symbol */
    currencySymbol: "€",
    
    /** Locale for number/date formatting */
    locale: "en-IE",
    
    /** Default county/region for inventory display */
    defaultRegion: "Dublin",
    
    /** Distance unit: 'km' or 'mi' */
    distanceUnit: "km" as const,
    
    /** Vehicle registration format hint */
    registrationFormat: "YY-C-NNNNN (e.g., 221-D-12345)",
  },

  // =========================================================================
  // FINANCE SETTINGS
  // =========================================================================
  finance: {
    /** Default APR for finance calculator (%) */
    defaultAPR: 8.9,
    
    /** Minimum deposit percentage */
    minDepositPercent: 10,
    
    /** Maximum finance term in months */
    maxTermMonths: 60,
    
    /** Finance provider name (for disclaimers) */
    providerName: "Bank of Ireland Finance",
    
    /** Regulatory text for finance ads */
    regulatoryText: "Finance is subject to status. Terms and conditions apply. The dealership is an appointed representative of the finance provider.",
  },

  // =========================================================================
  // SEO & METADATA
  // =========================================================================
  seo: {
    /** Default page title suffix */
    titleSuffix: " | Premium Cars Dublin",
    
    /** Open Graph image path */
    ogImage: "/og-image.jpg",
    
    /** Twitter handle (without @) */
    twitterHandle: "premiermotorsie",
    
    /** Google Analytics ID (optional) */
    googleAnalyticsId: "",
    
    /** Google Tag Manager ID (optional) */
    gtmId: "",
  },

  // =========================================================================
  // FEATURE FLAGS
  // =========================================================================
  features: {
    /** Enable finance calculator */
    financeCalculator: true,
    
    /** Enable "Sell Your Car" feature */
    sellYourCar: true,
    
    /** Enable walkaround video requests */
    walkaroundRequests: true,
    
    /** Enable "Car Suits Me" quiz */
    carSuitsMe: true,
    
    /** Enable WhatsApp integration */
    whatsapp: true,
    
    /** Enable live chat (requires external service) */
    liveChat: false,
    
    /** Enable electric vehicles section */
    electricVehicles: true,
    
    /** Enable service booking (requires external service) */
    serviceBooking: false,
  },

  // =========================================================================
  // DATA SOURCE CONFIGURATION
  // =========================================================================
  dataSource: {
    /**
     * Where to load vehicle inventory from:
     * - 'static': Use /src/data/inventory.ts (demo mode)
     * - 'supabase': Load from Supabase database
     * - 'api': Load from external API endpoint
     * 
     * NOTE: Change to "supabase" once database is configured!
     */
    inventorySource: "supabase" as const,  // Using Supabase database
    
    /**
     * External API endpoint (if using 'api' source)
     */
    apiEndpoint: "",
    
    /**
     * Enable real-time inventory updates (requires Supabase)
     */
    realtimeUpdates: false,
  },
}

// Type exports for use in components
export type SiteConfig = typeof siteConfig
export type ThemePreset = typeof siteConfig.branding.themePreset
export type DataSource = typeof siteConfig.dataSource.inventorySource

