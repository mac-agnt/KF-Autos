/**
 * Irish Formatting Utilities
 * Single source of truth for all price, mileage, and registration formatting
 */

// ============================================================================
// CORE FORMATTING (Primary functions)
// ============================================================================

/**
 * Format price in Euro with proper Irish formatting
 */
export function formatEUR(price: number): string {
  return `€${price.toLocaleString('en-IE', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  })}`
}

/**
 * Format mileage in kilometres
 */
export function formatKm(mileage: number): string {
  return `${mileage.toLocaleString('en-IE')} km`
}

/**
 * Normalize Irish registration plates consistently
 * Examples: "221-G-12345", "191-D-45678", "242-WW-1234"
 */
export function normalizeIrishReg(reg: string): string {
  return reg.toUpperCase().replace(/\s+/g, '-')
}

/**
 * Format NCT expiry information
 */
export function formatNCT(nctExpiry?: string): string {
  if (!nctExpiry || nctExpiry === 'N/A') return 'Not applicable'
  return nctExpiry
}

/**
 * Format tax status information
 */
export function formatTax(taxed?: string): string {
  if (!taxed || taxed === 'N/A') return 'Please enquire'
  return taxed
}

/**
 * Get CO2 emissions band with description
 */
export function getCO2Band(co2?: number): string {
  if (!co2) return 'Unknown'
  if (co2 <= 120) return 'A - Low emissions'
  if (co2 <= 140) return 'B - Moderate emissions'
  if (co2 <= 155) return 'C - Average emissions'
  return 'D+ - Higher emissions'
}

/**
 * Format owner count text
 */
export function getOwnerText(owners: number): string {
  if (owners === 0) return 'Brand New'
  if (owners === 1) return '1 Previous Owner'
  return `${owners} Previous Owners`
}

/**
 * Truncate text with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength).trim() + '...'
}

// ============================================================================
// LEGACY ALIASES (For backwards compatibility)
// ============================================================================

/**
 * @deprecated Use formatEUR instead
 */
export function formatPrice(price: number): string {
  return formatEUR(price)
}

/**
 * @deprecated Use formatKm instead
 */
export function formatMileage(km: number): string {
  return formatKm(km)
}

// ============================================================================
// ADDITIONAL UTILITIES
// ============================================================================

/**
 * Format engine size in litres
 */
export function formatEngineSize(cc: number): string {
  const litres = (cc / 1000).toFixed(1)
  return `${litres}L`
}

/**
 * Format Irish phone number
 */
export function formatPhone(phone: string): string {
  // Format as +353 1 234 5678 or +353 87 123 4567
  return phone.replace(/(\+353)(\d{1,2})(\d{3})(\d{4})/, '$1 $2 $3 $4')
}

// ============================================================================
// FINANCE CALCULATIONS
// ============================================================================

/**
 * Calculate monthly finance estimate (rough calculation)
 * Based on typical Irish HP rates (7-9% APR)
 */
export function calculateMonthlyFinance(
  price: number,
  depositPercent: number = 10,
  months: number = 48,
  apr: number = 8.5
): number {
  const deposit = price * (depositPercent / 100)
  const loanAmount = price - deposit
  const monthlyRate = apr / 100 / 12
  const monthlyPayment =
    (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, months)) /
    (Math.pow(1 + monthlyRate, months) - 1)
  
  return Math.round(monthlyPayment)
}

// ============================================================================
// REGISTRATION & TAX
// ============================================================================

/**
 * Format registration year (e.g., "2021 (211)")
 */
export function formatRegistration(year: number, month?: number): string {
  if (!month) return year.toString()
  
  // Irish registration plates: YY1 (Jan-Jun) or YY2 (Jul-Dec)
  const yearShort = year.toString().slice(-2)
  const period = month <= 6 ? '1' : '2'
  
  return `${year} (${yearShort}${period})`
}

/**
 * Calculate road tax band based on emissions
 */
export function getRoadTaxBand(co2: number): string {
  if (co2 <= 120) return 'A'
  if (co2 <= 140) return 'B'
  if (co2 <= 155) return 'C'
  if (co2 <= 170) return 'D'
  if (co2 <= 190) return 'E'
  if (co2 <= 225) return 'F'
  return 'G'
}

/**
 * Get annual road tax estimate (2024 rates)
 */
export function getRoadTaxEstimate(co2: number): number {
  const band = getRoadTaxBand(co2)
  const taxRates: Record<string, number> = {
    A: 120,
    B: 170,
    C: 280,
    D: 441,
    E: 677,
    F: 1007,
    G: 1809,
  }
  return taxRates[band] || 0
}

/**
 * Format NCT status with detailed expiry information
 */
export function formatNCTStatus(
  hasNCT: boolean,
  expiryDate?: string
): string {
  if (!hasNCT) return 'NCT Due'
  if (expiryDate) {
    const expiry = new Date(expiryDate)
    const months = Math.floor(
      (expiry.getTime() - Date.now()) / (1000 * 60 * 60 * 24 * 30)
    )
    if (months <= 0) return 'NCT Expired'
    if (months <= 3) return `NCT Expires Soon (${months} months)`
    return `NCT Valid until ${expiry.toLocaleDateString('en-IE', { month: 'short', year: 'numeric' })}`
  }
  return 'NCT Valid'
}

// ============================================================================
// DISPLAY UTILITIES
// ============================================================================

/**
 * Shorten large numbers for display (e.g., 25000 -> 25k)
 */
export function shortenNumber(num: number): string {
  if (num >= 1000) {
    return (num / 1000).toFixed(0) + 'k'
  }
  return num.toString()
}
