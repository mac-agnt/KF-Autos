export type InboxSource = 'email' | 'whatsapp' | 'website'

export interface InboxMessage {
  id: string
  at: string
  direction: 'in' | 'out'
  text: string
}

export interface InboxThread {
  id: string
  source: InboxSource
  fromName: string
  fromHandle: string
  preview: string
  lastMessageAt: string
  unread: boolean
  vehicleId?: string
  vehicleLabel?: string
  contact: {
    email?: string
    phone?: string
  }
  messages: InboxMessage[]
}
