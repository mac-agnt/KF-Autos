/**
 * Finance Calculation Utilities
 * Irish market HP (Hire Purchase) calculations with honest estimates
 */

export interface FinanceParams {
  price: number
  deposit: number
  termMonths: number
  apr: number
}

export interface MonthlyBudgetParams {
  monthly: number
  deposit: number
  termMonths: number
  apr: number
}

/**
 * Calculate monthly payment using HP amortization formula
 * P = [r * PV] / [1 - (1 + r)^-n]
 * Where:
 * - P = monthly payment
 * - PV = loan amount (price - deposit)
 * - r = monthly interest rate (APR / 12 / 100)
 * - n = number of months
 */
export function calculateMonthlyPayment({
  price,
  deposit,
  termMonths,
  apr,
}: FinanceParams): number {
  const loanAmount = price - deposit
  
  // Handle zero interest edge case
  if (apr === 0) {
    return Math.round(loanAmount / termMonths)
  }
  
  const monthlyRate = apr / 100 / 12
  const payment =
    (monthlyRate * loanAmount) /
    (1 - Math.pow(1 + monthlyRate, -termMonths))
  
  return Math.round(payment)
}

/**
 * Estimate maximum affordable price from monthly budget
 * Reverses the monthly payment calculation:
 * PV = P * [1 - (1 + r)^-n] / r
 * Then adds deposit back to get max price
 */
export function estimateMaxPriceFromMonthly({
  monthly,
  deposit,
  termMonths,
  apr,
}: MonthlyBudgetParams): number {
  // Handle zero interest edge case
  if (apr === 0) {
    return Math.round(monthly * termMonths + deposit)
  }
  
  const monthlyRate = apr / 100 / 12
  const loanAmount =
    (monthly * (1 - Math.pow(1 + monthlyRate, -termMonths))) / monthlyRate
  
  const maxPrice = loanAmount + deposit
  
  return Math.round(maxPrice)
}

/**
 * Calculate total amount payable over the term
 */
export function calculateTotalPayable({
  price,
  deposit,
  termMonths,
  apr,
}: FinanceParams): number {
  const monthlyPayment = calculateMonthlyPayment({
    price,
    deposit,
    termMonths,
    apr,
  })
  
  return deposit + monthlyPayment * termMonths
}

/**
 * Calculate total interest paid
 */
export function calculateTotalInterest({
  price,
  deposit,
  termMonths,
  apr,
}: FinanceParams): number {
  const totalPayable = calculateTotalPayable({ price, deposit, termMonths, apr })
  return totalPayable - price
}

/**
 * Generate price range options for cash mode
 * Based on inventory min/max with sensible steps
 */
export function generatePriceRanges(
  minPrice: number,
  maxPrice: number
): { value: number; label: string }[] {
  const ranges: { value: number; label: string }[] = []
  
  // Round to nearest 5k
  const start = Math.floor(minPrice / 5000) * 5000
  const end = Math.ceil(maxPrice / 5000) * 5000
  
  // Generate ranges in 5k increments
  for (let price = start; price <= end; price += 5000) {
    ranges.push({
      value: price,
      label: `€${(price / 1000).toFixed(0)}k`,
    })
  }
  
  return ranges
}

/**
 * Generate monthly budget options
 * Irish typical range: €150 - €1,500/month
 */
export function generateMonthlyBudgetRanges(): { value: number; label: string }[] {
  const ranges: { value: number; label: string }[] = []
  
  // €150 - €500 in €50 increments
  for (let amount = 150; amount <= 500; amount += 50) {
    ranges.push({
      value: amount,
      label: `€${amount}`,
    })
  }
  
  // €500 - €1,000 in €100 increments
  for (let amount = 600; amount <= 1000; amount += 100) {
    ranges.push({
      value: amount,
      label: `€${amount}`,
    })
  }
  
  // €1,000 - €1,500 in €100 increments
  for (let amount = 1100; amount <= 1500; amount += 100) {
    ranges.push({
      value: amount,
      label: `€${amount}`,
    })
  }
  
  return ranges
}

/**
 * Generate term options (months)
 */
export function generateTermOptions(): { value: number; label: string }[] {
  return [
    { value: 24, label: '24 months' },
    { value: 36, label: '36 months' },
    { value: 48, label: '48 months' },
    { value: 60, label: '60 months' },
    { value: 72, label: '72 months' },
  ]
}

/**
 * Default finance parameters for Irish market
 */
export const DEFAULT_FINANCE_PARAMS = {
  apr: 7.9, // Representative APR
  deposit: 2000, // Default deposit amount
  depositPercent: 10, // 10% deposit
  termMonths: 48, // 4 years
  minDeposit: 500,
  maxDeposit: 50000,
}

/**
 * Legacy exports for backwards compatibility with finance-calculator page
 */
export const DEFAULT_APR = DEFAULT_FINANCE_PARAMS.apr
export const MIN_APR = 3.9
export const MAX_APR = 15.9

export const FINANCE_TERM_OPTIONS = [
  { value: 24, label: '24 months (2 years)' },
  { value: 36, label: '36 months (3 years)' },
  { value: 48, label: '48 months (4 years)' },
  { value: 60, label: '60 months (5 years)' },
  { value: 72, label: '72 months (6 years)' },
]

/**
 * Legacy calculateFinance function for backwards compatibility
 * Returns detailed calculation object
 */
export function calculateFinance(
  vehiclePrice: number,
  deposit: number,
  termMonths: number,
  apr: number
) {
  const principal = vehiclePrice - deposit
  const monthlyPayment = calculateMonthlyPayment({
    price: vehiclePrice,
    deposit,
    termMonths,
    apr,
  })
  const totalRepayable = deposit + monthlyPayment * termMonths
  const totalInterest = totalRepayable - vehiclePrice

  return {
    vehiclePrice,
    deposit,
    principal,
    termMonths,
    apr,
    monthlyPayment,
    totalRepayable,
    totalInterest,
  }
}

/**
 * Format currency for display
 */
export function formatCurrency(amount: number): string {
  return `€${amount.toLocaleString('en-IE', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`
}

/**
 * Calculate suggested deposit (10% of price, min €500)
 */
export function calculateSuggestedDeposit(price: number): number {
  const tenPercent = Math.round(price * 0.1)
  return Math.max(tenPercent, DEFAULT_FINANCE_PARAMS.minDeposit)
}
