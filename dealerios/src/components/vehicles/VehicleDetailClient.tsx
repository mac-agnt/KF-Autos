'use client'

import { useState } from 'react'
import { Vehicle } from '@/data/inventory'
import { dealerInfo } from '@/data/dealer'
import WalkaroundRequestModal from '@/components/leads/WalkaroundRequestModal'
import LeadModal from '@/components/leads/LeadModal'
import VDPStickyCTA from './VDPStickyCTA'
import TrustSection from '@/components/trust/TrustSection'

interface VehicleDetailClientProps {
  vehicle: Vehicle
  carTitle: string
}

export default function VehicleDetailClient({ vehicle, carTitle }: VehicleDetailClientProps) {
  const [isWalkaroundModalOpen, setIsWalkaroundModalOpen] = useState(false)
  const [isEnquireModalOpen, setIsEnquireModalOpen] = useState(false)

  return (
    <>
      {/* Desktop Sticky CTA */}
      <div className="hidden lg:block">
        <VDPStickyCTA
          vehicleId={vehicle.id}
          vehicleTitle={carTitle}
          vehiclePrice={vehicle.price}
          onWalkaroundClick={() => setIsWalkaroundModalOpen(true)}
          onEnquireClick={() => setIsEnquireModalOpen(true)}
        />
      </div>

      {/* Mobile: Compact trust section */}
      <div className="lg:hidden mb-6">
        <TrustSection variant="compact" />
      </div>

      {/* Walkaround Modal */}
      <WalkaroundRequestModal
        isOpen={isWalkaroundModalOpen}
        onClose={() => setIsWalkaroundModalOpen(false)}
        carId={vehicle.id}
        carTitle={carTitle}
        dealerWhatsApp={dealerInfo.contact.whatsapp}
        dealerPhone={dealerInfo.contact.phone}
      />

      {/* Lead Modal */}
      <LeadModal 
        isOpen={isEnquireModalOpen}
        onClose={() => setIsEnquireModalOpen(false)}
        context={{
          page: 'VDP',
          vehicleId: vehicle.id,
          vehicleTitle: carTitle,
          vehiclePrice: vehicle.price,
        }}
      />
    </>
  )
}
