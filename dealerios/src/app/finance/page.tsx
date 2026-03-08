'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { dealerInfo } from '@/data/dealer'
import { formatPrice, calculateMonthlyFinance } from '@/lib/format'
import { Calculator, Phone, Mail, Info } from 'lucide-react'

export default function FinancePage() {
  const [price, setPrice] = useState('25000')
  const [deposit, setDeposit] = useState('10')
  const [term, setTerm] = useState('48')
  const [apr, setApr] = useState('8.5')

  const vehiclePrice = parseFloat(price) || 0
  const depositPercent = parseFloat(deposit) || 10
  const months = parseInt(term) || 48
  const interestRate = parseFloat(apr) || 8.5

  const monthlyPayment = vehiclePrice > 0 
    ? calculateMonthlyFinance(vehiclePrice, depositPercent, months, interestRate)
    : 0

  const depositAmount = (vehiclePrice * depositPercent) / 100
  const loanAmount = vehiclePrice - depositAmount
  const totalPayable = (monthlyPayment * months) + depositAmount
  const totalInterest = totalPayable - vehiclePrice

  return (
    <div className="container py-12">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <Calculator className="h-8 w-8 text-primary" />
          <h1 className="text-4xl font-bold">Car Finance</h1>
        </div>
        <p className="text-lg text-muted-foreground">
          Flexible finance options to help you drive away in your dream car. Calculate your monthly payments below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Calculator */}
        <div className="lg:col-span-2">
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Finance Calculator</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Vehicle Price */}
              <div>
                <Label htmlFor="price">Vehicle Price</Label>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xl">€</span>
                  <Input
                    id="price"
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="text-xl font-semibold"
                  />
                </div>
              </div>

              {/* Deposit */}
              <div>
                <Label htmlFor="deposit">Deposit (%)</Label>
                <Input
                  id="deposit"
                  type="number"
                  value={deposit}
                  onChange={(e) => setDeposit(e.target.value)}
                  className="mt-2"
                  min="0"
                  max="100"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Deposit amount: {formatPrice(depositAmount)}
                </p>
              </div>

              {/* Term */}
              <div>
                <Label htmlFor="term">Loan Term</Label>
                <Select value={term} onValueChange={setTerm}>
                  <SelectTrigger id="term" className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="24">24 months (2 years)</SelectItem>
                    <SelectItem value="36">36 months (3 years)</SelectItem>
                    <SelectItem value="48">48 months (4 years)</SelectItem>
                    <SelectItem value="60">60 months (5 years)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* APR */}
              <div>
                <Label htmlFor="apr">APR (%)</Label>
                <Input
                  id="apr"
                  type="number"
                  value={apr}
                  onChange={(e) => setApr(e.target.value)}
                  className="mt-2"
                  step="0.1"
                  min="0"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Typical APR: 7.9% - 9.9% (depending on credit profile)
                </p>
              </div>

              {/* Results */}
              <div className="bg-primary/10 rounded-lg p-6 space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Monthly Payment</p>
                  <p className="text-4xl font-bold text-primary">
                    {formatPrice(monthlyPayment)}<span className="text-lg">/month</span>
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                  <div>
                    <p className="text-sm text-muted-foreground">Loan Amount</p>
                    <p className="text-lg font-semibold">{formatPrice(loanAmount)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Payable</p>
                    <p className="text-lg font-semibold">{formatPrice(totalPayable)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Interest</p>
                    <p className="text-lg font-semibold">{formatPrice(totalInterest)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Loan Term</p>
                    <p className="text-lg font-semibold">{months} months</p>
                  </div>
                </div>
              </div>

              <div className="bg-muted/40 rounded-lg p-4 flex items-start gap-3">
                <Info className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                <p className="text-sm text-muted-foreground">
                  This is an estimate only. Your actual finance terms may vary based on your credit profile 
                  and the lender&apos;s assessment. All finance is subject to approval.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Finance Types */}
          <Card>
            <CardHeader>
              <CardTitle>Finance Options Available</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h4 className="font-semibold mb-2">💳 Hire Purchase (HP)</h4>
                  <p className="text-sm text-muted-foreground">
                    Spread the cost with fixed monthly payments. Own the car outright at the end of the term.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">🔄 Personal Contract Plan (PCP)</h4>
                  <p className="text-sm text-muted-foreground">
                    Lower monthly payments with optional final payment. Flexibility to return, part-exchange, or buy.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">🏦 Personal Loan</h4>
                  <p className="text-sm text-muted-foreground">
                    Borrow from your bank or credit union. Own the car from day one with competitive rates.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="space-y-6">
            {/* Why Finance */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Why Finance With Us?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-start gap-2">
                  <span className="text-primary">✓</span>
                  <div>
                    <p className="font-semibold">Competitive Rates</p>
                    <p className="text-muted-foreground">From 7.9% APR on selected models</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-primary">✓</span>
                  <div>
                    <p className="font-semibold">Flexible Terms</p>
                    <p className="text-muted-foreground">Choose 24-60 month terms to suit your budget</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-primary">✓</span>
                  <div>
                    <p className="font-semibold">Quick Approval</p>
                    <p className="text-muted-foreground">Get a decision in minutes, not days</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-primary">✓</span>
                  <div>
                    <p className="font-semibold">No Hidden Fees</p>
                    <p className="text-muted-foreground">Transparent pricing with no surprises</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Need Help?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Our finance experts are here to help you find the best deal for your circumstances.
                </p>
                <div className="space-y-3">
                  <Button className="w-full" asChild>
                    <a href={`tel:${dealerInfo.contact.phone.replace(/\s/g, '')}`}>
                      <Phone className="mr-2 h-4 w-4" />
                      Call Us
                    </a>
                  </Button>
                  <Button variant="outline" className="w-full" asChild>
                    <a href={`mailto:${dealerInfo.contact.email}?subject=Finance Enquiry`}>
                      <Mail className="mr-2 h-4 w-4" />
                      Email Us
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Requirements */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">What You&apos;ll Need</CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-2">
                <p className="text-muted-foreground">• Valid Irish driving licence</p>
                <p className="text-muted-foreground">• Proof of address (utility bill)</p>
                <p className="text-muted-foreground">• Proof of income (payslips)</p>
                <p className="text-muted-foreground">• Bank statements (3 months)</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mt-12 bg-muted/20 rounded-lg p-6">
        <p className="text-xs text-muted-foreground">
          <strong>Important Information:</strong> All finance is subject to status and approval. Terms and conditions apply. 
          You must be 18 or over and a permanent Irish resident. Guarantees and indemnities may be required. 
          The typical APR shown is for illustration purposes only and your actual rate may differ. 
          Missing payments could have severe consequences and may make obtaining credit more difficult. 
          {dealerInfo.name} acts as a credit broker and not a lender.
        </p>
      </div>
    </div>
  )
}
