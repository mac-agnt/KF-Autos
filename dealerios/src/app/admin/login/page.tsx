'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Car, AlertCircle, Loader2 } from 'lucide-react'
import { getSession, signIn } from '@/lib/supabase-auth'
import { siteConfig } from '@/config/site.config'
import { isSupabaseConfigured } from '@/lib/supabase'

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const supabaseConfigured = isSupabaseConfigured()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    if (!supabaseConfigured && email === 'demo@dealer.com' && password === 'demo1234') {
      router.push('/admin')
      return
    }

    const result = await signIn(email, password)

    if (result.error) {
      setError(result.error.message || 'Sign-in failed.')
      setIsLoading(false)
    } else {
      const session = await getSession()
      if (!session) {
        setError('Signed in, but no session was found.')
        setIsLoading(false)
        return
      }
      router.replace('/admin')
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-11 h-11 rounded-xl bg-primary/15 flex items-center justify-center mx-auto mb-4">
            <Car className="w-5 h-5 text-primary" />
          </div>
          <h1 className="text-lg font-semibold text-foreground">Admin Panel</h1>
          <p className="text-xs text-muted-foreground mt-1">
            {siteConfig.dealership.name}
          </p>
        </div>

        {/* Form */}
        <div className="glass-surface p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="text-xs text-muted-foreground font-medium block mb-1.5">
                Email
              </label>
              <input
                id="email"
                type="email"
                placeholder="admin@dealer.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="glass-input"
              />
            </div>

            <div>
              <label htmlFor="password" className="text-xs text-muted-foreground font-medium block mb-1.5">
                Password
              </label>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="glass-input"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 text-xs text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-2 rounded-xl">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full glass-btn glass-btn-primary h-10 text-[13px] font-medium disabled:opacity-40"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>
        </div>

        {/* Demo hint */}
        <div className="mt-4 glass-surface-raised p-3">
          {!supabaseConfigured ? (
            <p className="text-[11px] text-muted-foreground text-center">
              <strong className="text-foreground">Demo Mode:</strong> Use demo@dealer.com / demo1234
            </p>
          ) : (
            <p className="text-[11px] text-muted-foreground text-center">
              <strong className="text-foreground">Supabase enabled:</strong> Create an admin user in Supabase Auth, or run{' '}
              <code className="px-1 py-0.5 rounded bg-white/[0.06] text-[10px]">npm run create:demo-admin</code>
            </p>
          )}
        </div>

        {/* Back link */}
        <div className="text-center mt-6">
          <a
            href="/"
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Back to website
          </a>
        </div>
      </div>
    </div>
  )
}
