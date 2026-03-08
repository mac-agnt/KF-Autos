import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { LayoutNavbar } from '@/components/layout/LayoutNavbar'
import { LayoutFooter } from '@/components/layout/LayoutFooter'
import PageTransition from '@/components/layout/PageTransition'
import { GlobalCTAProvider } from '@/components/layout/GlobalCTA'
import { siteConfig } from '@/config/site.config'

const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: `${siteConfig.dealership.name}${siteConfig.seo.titleSuffix}`,
  description: siteConfig.dealership.description,
  openGraph: {
    title: siteConfig.dealership.name,
    description: siteConfig.dealership.description,
    siteName: siteConfig.dealership.name,
    images: [siteConfig.seo.ogImage],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: siteConfig.dealership.name,
    description: siteConfig.dealership.description,
    site: siteConfig.seo.twitterHandle ? `@${siteConfig.seo.twitterHandle}` : undefined,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={inter.variable} style={{ backgroundColor: '#0a0b0d' }}>
      <head>
        <meta name="theme-color" content="#0a0b0d" />
      </head>
      <body className={`${inter.className} bg-background text-foreground`}>
        <GlobalCTAProvider>
          <LayoutNavbar />
          <main className="min-h-screen pb-sticky-bar lg:pb-0">
            <PageTransition>
              {children}
            </PageTransition>
          </main>
          <LayoutFooter />
        </GlobalCTAProvider>
      </body>
    </html>
  )
}
