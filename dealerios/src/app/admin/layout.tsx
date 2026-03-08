'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { 
  Car, 
  LayoutDashboard, 
  MessageSquare, 
  Inbox,
  Megaphone,
  Settings, 
  LogOut,
  Menu,
  X,
  ChevronRight
} from 'lucide-react'
import { getAuthClient } from '@/lib/supabase-auth'
import { siteConfig } from '@/config/site.config'

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Vehicles', href: '/admin/vehicles', icon: Car },
  { name: 'Leads', href: '/admin/leads', icon: MessageSquare },
  { name: 'Inbox', href: '/admin/inbox', icon: Inbox },
  { name: 'Social Studio', href: '/admin/social', icon: Megaphone },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
]

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const pathnameRef = useRef(pathname)
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [userEmail, setUserEmail] = useState<string | null>(null)

  function timeoutAfter(ms: number) {
    return new Promise<never>((_resolve, reject) => {
      setTimeout(() => reject(new Error(`Auth check timed out after ${ms}ms`)), ms)
    })
  }

  useEffect(() => {
    pathnameRef.current = pathname
  }, [pathname])

  useEffect(() => {
    checkAuth()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Keep auth state in sync (prevents "stuck on login" / race conditions)
  useEffect(() => {
    const client = getAuthClient()
    if (!client) return

    const { data } = client.auth.onAuthStateChange((_event, session) => {
      const currentPath = pathnameRef.current

      if (!session) {
        setIsAuthenticated(false)
        setUserEmail(null)
        if (currentPath !== '/admin/login') router.replace('/admin/login')
        return
      }

      setIsAuthenticated(true)
      setUserEmail(session.user.email || null)
    })

    return () => {
      data.subscription.unsubscribe()
    }
  }, [router])

  async function checkAuth() {
    const client = getAuthClient()
    if (!client) {
      // Demo mode - allow access without auth
      setIsAuthenticated(true)
      setUserEmail('demo@dealer.com')
      setIsLoading(false)
      return
    }

    let session = null as null | { user: { email?: string | null } }
    try {
      const res = await Promise.race([client.auth.getSession(), timeoutAfter(4000)])
      session = (res as any)?.data?.session ?? null
    } catch (e) {
      console.warn('[admin] Auth check failed, falling back to demo mode:', e)
      setIsAuthenticated(true)
      setUserEmail('demo@dealer.com')
      setIsLoading(false)
      return
    }
    
    if (!session) {
      setIsAuthenticated(false)
      setUserEmail(null)
      setIsLoading(false)
      if (pathname !== '/admin/login') router.replace('/admin/login')
      return
    }

    setIsAuthenticated(true)
    setUserEmail(session.user.email || null)
    setIsLoading(false)
  }

  async function handleSignOut() {
    const client = getAuthClient()
    if (client) {
      await client.auth.signOut()
    }
    router.push('/admin/login')
  }

  if (pathname === '/admin/login') {
    return <div className="admin-theme admin-aurora min-h-screen bg-background text-foreground">{children}</div>
  }

  if (isLoading) {
    return (
      <div className="admin-theme admin-aurora min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-sm text-muted-foreground">Loading...</div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="admin-theme admin-aurora min-h-screen bg-background flex items-center justify-center p-6">
        <div className="max-w-sm w-full glass-surface p-6 text-center">
          <div className="text-sm text-muted-foreground">You need to sign in to access the admin panel.</div>
          <button
            onClick={() => router.replace('/admin/login')}
            className="mt-4 w-full glass-btn glass-btn-primary h-10 rounded-lg text-sm"
          >
            Go to login
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-theme admin-aurora min-h-screen bg-background text-foreground">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden bg-black/60 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 z-50 h-full w-[260px]
        border-r border-white/[0.06]
        bg-[rgba(10,13,20,0.85)] backdrop-blur-2xl
        transform transition-transform duration-200 ease-out
        lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Logo */}
        <div className="h-14 flex items-center justify-between px-5">
          <Link href="/admin" className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-primary/15 flex items-center justify-center">
              <Car className="w-3.5 h-3.5 text-primary" />
            </div>
            <span className="font-semibold text-[13px] text-foreground">Admin</span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/[0.06] text-muted-foreground transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="px-3 pt-2 space-y-0.5">
          {navigation.map((item) => {
            const isActive = pathname === item.href ||
              (item.href !== '/admin' && pathname.startsWith(item.href))

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`
                  relative flex items-center gap-3 px-3 py-2 rounded-lg text-[13px]
                  transition-colors duration-150
                  ${isActive
                    ? 'bg-white/[0.06] text-foreground'
                    : 'text-muted-foreground hover:bg-white/[0.04] hover:text-foreground'
                  }
                `}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] h-4 rounded-full bg-primary" />
                )}
                <item.icon className={`w-4 h-4 ${isActive ? 'text-primary' : ''}`} />
                {item.name}
              </Link>
            )
          })}
        </nav>

        {/* User section */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/[0.06]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground truncate">{userEmail}</span>
            <button
              onClick={handleSignOut}
              className="p-1.5 rounded-lg hover:bg-white/[0.06] text-muted-foreground hover:text-foreground transition-colors"
              title="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-[260px] relative z-[1]">
        <main className="p-5 pt-16 lg:p-8 lg:pt-8 max-w-[1400px]">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden mb-5 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-[13px] glass-btn"
          >
            <Menu className="w-4 h-4" />
            Menu
          </button>
          {children}
        </main>
      </div>
    </div>
  )
}

