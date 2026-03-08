'use client'

import { useState, createContext, useContext, ReactNode } from 'react'
import StickyMobileCTA from './StickyMobileCTA'
import LeadModal from '../leads/LeadModal'

interface LeadContext {
  page?: string
  vehicleId?: string
  vehicleTitle?: string
  vehiclePrice?: number
}

interface GlobalCTAContextType {
  openLeadModal: (context?: LeadContext) => void
  setEnquireLabel: (label: string) => void
}

const GlobalCTAContext = createContext<GlobalCTAContextType | null>(null)

export function useGlobalCTA() {
  const context = useContext(GlobalCTAContext)
  if (!context) {
    throw new Error('useGlobalCTA must be used within GlobalCTAProvider')
  }
  return context
}

interface GlobalCTAProviderProps {
  children: ReactNode
}

export function GlobalCTAProvider({ children }: GlobalCTAProviderProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [leadContext, setLeadContext] = useState<LeadContext | undefined>()
  const [enquireLabel, setEnquireLabel] = useState('Enquire')

  const openLeadModal = (context?: LeadContext) => {
    setLeadContext(context)
    setIsModalOpen(true)
  }

  return (
    <GlobalCTAContext.Provider value={{ openLeadModal, setEnquireLabel }}>
      {children}
      
      {/* Sticky Mobile CTA Bar */}
      <StickyMobileCTA 
        onEnquireClick={() => openLeadModal()}
        enquireLabel={enquireLabel}
      />
      
      {/* Lead Modal */}
      <LeadModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        context={leadContext}
      />
    </GlobalCTAContext.Provider>
  )
}
