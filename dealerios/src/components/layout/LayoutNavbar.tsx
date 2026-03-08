'use client'

import { usePathname } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'

export function LayoutNavbar() {
  const pathname = usePathname()
  if (pathname?.startsWith('/admin')) return null
  return <Navbar />
}
