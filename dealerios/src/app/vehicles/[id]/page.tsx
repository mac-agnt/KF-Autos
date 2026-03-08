import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getVehicleById } from '@/lib/vehicles'
import { dealerInfo } from '@/data/dealer'
import { formatEUR, formatKm, formatNCT, formatTax, getCO2Band, getOwnerText } from '@/lib/format'
import { calculateMonthlyPayment } from '@/lib/finance'
import { ChevronRight } from 'lucide-react'
import { siteConfig } from '@/config/site.config'
import { getGalleryImages } from '@/lib/vehicle-images'
import VehicleGallery from '@/components/vdp/VehicleGallery'
import PurchasePanel from '@/components/vdp/PurchasePanel'
import KeyFactsGrid from '@/components/vdp/KeyFactsGrid'
import GetAccessGate from '@/components/vdp/GetAccessGate'
import InstantEnquiry from '@/components/vdp/InstantEnquiry'

export async function generateMetadata({ params }: { params: { id: string } }) {
  const vehicle = await getVehicleById(params.id)
  
  if (!vehicle) {
    return { title: 'Vehicle Not Found' }
  }

  return {
    title: `${vehicle.year} ${vehicle.make} ${vehicle.model} | ${dealerInfo.name}`,
    description: `${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.variant || ''} - ${formatEUR(vehicle.price)}. ${vehicle.fuel}, ${vehicle.transmission}, ${formatKm(vehicle.mileage)}.`,
    alternates: {
      canonical: `${siteConfig.contact.website}/vehicles/${params.id}`,
    },
  }
}

export default async function VehicleDetailPage({ params }: { params: { id: string } }) {
  const vehicle = await getVehicleById(params.id)

  if (!vehicle) {
    notFound()
  }

  const discountAmount = vehicle.originalPrice 
    ? vehicle.originalPrice - vehicle.price 
    : 0
  
  const carTitle = `${vehicle.year} ${vehicle.make} ${vehicle.model}`
  const monthlyEstimate = calculateMonthlyPayment({
    price: vehicle.price,
    deposit: Math.max(Math.round(vehicle.price * 0.1), 500),
    termMonths: 60,
    apr: 5.9,
  })

  const keyFacts = [
    { label: 'Year', value: `${vehicle.year}` },
    { label: 'Mileage', value: formatKm(vehicle.mileage) },
    { label: 'Fuel', value: vehicle.fuel },
    { label: 'Transmission', value: vehicle.transmission },
    ...(vehicle.engineSize ? [{ label: 'Engine', value: vehicle.engineSize }] : []),
    ...(vehicle.condition === 'used' ? [{ label: 'Owners', value: getOwnerText(vehicle.owners) }] : []),
    ...(vehicle.nctExpiry && vehicle.nctExpiry !== 'N/A' ? [{ label: 'NCT', value: formatNCT(vehicle.nctExpiry) }] : []),
    ...(vehicle.warranty ? [{ label: 'Warranty', value: vehicle.warranty }] : []),
  ]
  const specsRows = [
    { label: 'Registration', value: vehicle.registration },
    { label: 'Body', value: vehicle.bodyType },
    { label: 'Colour', value: vehicle.color },
    { label: 'Doors', value: `${vehicle.doors}` },
    { label: 'Seats', value: `${vehicle.seats}` },
    ...(vehicle.engineSize ? [{ label: 'Engine', value: vehicle.engineSize }] : []),
    ...(vehicle.evRangeKm ? [{ label: 'EV range', value: `${vehicle.evRangeKm}km (WLTP)` }] : []),
    ...(vehicle.batteryKwh ? [{ label: 'Battery', value: `${vehicle.batteryKwh}kWh` }] : []),
    ...(vehicle.drivetrain ? [{ label: 'Drivetrain', value: vehicle.drivetrain }] : []),
    ...(vehicle.co2 ? [{ label: 'CO2', value: `${vehicle.co2}g/km (${getCO2Band(vehicle.co2)})` }] : []),
    { label: 'NCT', value: formatNCT(vehicle.nctExpiry) },
    { label: 'Tax', value: formatTax(vehicle.taxed) },
    ...(vehicle.condition === 'used' ? [{ label: 'Owners', value: getOwnerText(vehicle.owners) }] : []),
    { label: 'Location', value: vehicle.county },
  ]

  const website = siteConfig.contact.website.replace(/\/$/, '')
  const vehicleImages = getGalleryImages(vehicle)
  const imageUrls = vehicleImages.map((image) =>
    image.startsWith('http') ? image : `${website}${image}`
  )
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Vehicle',
    name: `${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.variant || ''}`.trim(),
    brand: vehicle.make,
    model: vehicle.model,
    vehicleModelDate: `${vehicle.year}`,
    mileageFromOdometer: {
      '@type': 'QuantitativeValue',
      value: vehicle.mileage,
      unitCode: 'KMT',
    },
    fuelType: vehicle.fuel,
    vehicleTransmission: vehicle.transmission,
    image: imageUrls,
    url: `${website}/vehicles/${vehicle.id}`,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'EUR',
      price: vehicle.price,
      availability: 'https://schema.org/InStock',
      url: `${website}/vehicles/${vehicle.id}`,
    },
  }

  return (
    <div className="min-h-screen bg-background pb-24 lg:pb-0">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* Breadcrumb */}
      <div className="border-b border-border">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href={vehicle.condition === 'new' ? '/new-cars' : '/used-cars'} className="hover:text-foreground transition-colors">
              {vehicle.condition === 'new' ? 'New' : 'Used'}
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-foreground font-medium">{vehicle.make} {vehicle.model}</span>
          </div>
        </div>
      </div>

      {/* Top: conversion-first */}
      <section className="py-8 md:py-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-6 lg:gap-8">
            <div>
              <VehicleGallery
                images={vehicle.images}
                image={vehicle.image}
                title={carTitle}
                isNew={vehicle.condition === 'new'}
                discountAmount={vehicle.isOnSale ? discountAmount : 0}
              />

              <div className="lg:hidden mt-4 rounded-2xl border border-border bg-card/70 p-4">
                <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground mb-1">{vehicle.registration}</p>
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                  {vehicle.year} {vehicle.make} {vehicle.model}
                </h1>
                {vehicle.variant && <p className="text-sm text-muted-foreground mt-1">{vehicle.variant}</p>}
                <p className="text-3xl font-semibold text-foreground mt-3">{formatEUR(vehicle.price)}</p>
                <Link href={`/finance-calculator?price=${vehicle.price}`} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Est. {formatEUR(monthlyEstimate)}/month
                </Link>
                <div className="mt-4">
                  <KeyFactsGrid facts={keyFacts} />
                </div>
              </div>

            </div>

            <div>
              <div className="hidden lg:block mb-4">
                <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground mb-1">{vehicle.registration}</p>
                <h1 className="text-3xl font-semibold tracking-tight text-foreground">
                  {vehicle.year} {vehicle.make} {vehicle.model}
                </h1>
                {vehicle.variant && <p className="text-sm text-muted-foreground mt-1">{vehicle.variant}</p>}
              </div>
              <PurchasePanel
                vehicleId={vehicle.id}
                vehicleLabel={carTitle}
                registration={vehicle.registration}
                price={vehicle.price}
                monthlyEstimate={monthlyEstimate}
                phone={dealerInfo.contact.phone}
                whatsapp={dealerInfo.contact.whatsapp}
                facts={keyFacts}
              />
            </div>
          </div>
        </div>
      </section>

      <GetAccessGate
        vehicle={{
          id: vehicle.id,
          reg: vehicle.registration,
          title: carTitle,
          year: vehicle.year,
          make: vehicle.make,
          model: vehicle.model,
          price: vehicle.price,
          fuel: vehicle.fuel,
          warranty: vehicle.warranty,
          description: vehicle.description,
          features: vehicle.features,
          proofPack: vehicle.proofPack,
        }}
        specsRows={specsRows}
        monthlyEstimate={monthlyEstimate}
        whatsappNumber={dealerInfo.contact.whatsapp}
        phoneNumber={dealerInfo.contact.phone}
        showTradeIn={siteConfig.features.sellYourCar}
      />

      <InstantEnquiry
        variant="mobile"
        vehicleId={vehicle.id}
        vehicleLabel={carTitle}
        registration={vehicle.registration}
        phoneNumber={dealerInfo.contact.phone}
        whatsappNumber={dealerInfo.contact.whatsapp}
      />
    </div>
  )
}
