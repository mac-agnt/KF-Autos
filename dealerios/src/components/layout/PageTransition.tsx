'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [displayPath, setDisplayPath] = useState(pathname)

  useEffect(() => {
    setDisplayPath(pathname)
  }, [pathname])

  return (
    <div key={displayPath} className="page-transition-wrapper">
      {children}
    </div>
  )
}
