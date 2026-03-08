'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Car, Users, TrendingUp, Plus, Eye, Clock, Inbox, Megaphone } from 'lucide-react'
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase'
import { vehicles as staticVehicles } from '@/data/inventory'
import { siteConfig } from '@/config/site.config'
import SectionHeader from '@/components/admin/ui/SectionHeader'
import StatCard from '@/components/admin/ui/StatCard'
import GlassPanel from '@/components/admin/ui/GlassPanel'

interface DashboardStats {
  totalVehicles: number
  activeVehicles: number
  newLeads: number
  featuredVehicles: number
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalVehicles: 0,
    activeVehicles: 0,
    newLeads: 0,
    featuredVehicles: 0,
  })
  const [recentVehicles, setRecentVehicles] = useState<Array<{
    id: string
    make: string
    model: string
    year: number
    price: number
    status?: string
  }>>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  async function loadDashboardData() {
    if (isSupabaseConfigured() && siteConfig.dataSource.inventorySource === 'supabase') {
      const client = getSupabaseClient()
      if (client) {
        const [vehiclesRes, leadsRes] = await Promise.all([
          client.from('vehicles').select('*'),
          client.from('leads').select('*').eq('status', 'new'),
        ])

        const vData = vehiclesRes.data as Array<Record<string, any>> | null
        if (vData) {
          setStats({
            totalVehicles: vData.length,
            activeVehicles: vData.filter(v => v.status === 'active').length,
            newLeads: leadsRes.data?.length || 0,
            featuredVehicles: vData.filter(v => v.is_featured).length,
          })
          setRecentVehicles(
            vData
              .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
              .slice(0, 5)
              .map(v => ({
                id: v.id,
                make: v.make,
                model: v.model,
                year: v.year,
                price: v.price,
                status: v.status,
              }))
          )
        }
        setIsLoading(false)
        return
      }
    }

    setStats({
      totalVehicles: staticVehicles.length,
      activeVehicles: staticVehicles.length,
      newLeads: 12,
      featuredVehicles: staticVehicles.filter(v => v.isFeatured).length,
    })
    setRecentVehicles(
      staticVehicles.slice(0, 5).map(v => ({
        id: v.id,
        make: v.make,
        model: v.model,
        year: v.year,
        price: v.price,
        status: 'active',
      }))
    )
    setIsLoading(false)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-pulse text-sm text-muted-foreground">Loading dashboard...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Dashboard"
        subtitle="Welcome to your dealership admin panel"
        actions={
          <Link
            href="/admin/vehicles/new"
            className="glass-btn glass-btn-primary h-9 px-4 text-[13px] gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Vehicle
          </Link>
        }
      />

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          label="Total Vehicles"
          value={stats.totalVehicles}
          icon={Car}
          iconColor="text-blue-400"
          iconBg="bg-blue-500/10"
        />
        <StatCard
          label="Active Listings"
          value={stats.activeVehicles}
          icon={Eye}
          iconColor="text-emerald-400"
          iconBg="bg-emerald-500/10"
        />
        <StatCard
          label="New Leads"
          value={stats.newLeads}
          icon={Users}
          iconColor="text-primary"
          iconBg="bg-primary/10"
        />
        <StatCard
          label="Featured"
          value={stats.featuredVehicles}
          icon={TrendingUp}
          iconColor="text-purple-400"
          iconBg="bg-purple-500/10"
        />
      </div>

      {/* Quick Actions + Recent */}
      <div className="grid lg:grid-cols-2 gap-4">
        <GlassPanel>
          <h2 className="text-sm font-semibold text-foreground mb-3">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-2">
            {[
              { href: '/admin/vehicles/new', icon: Plus, color: 'text-primary', bg: 'bg-primary/10', label: 'Add Vehicle', sub: 'New listing' },
              { href: '/admin/leads', icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10', label: 'View Leads', sub: `${stats.newLeads} new` },
              { href: '/admin/inbox', icon: Inbox, color: 'text-indigo-400', bg: 'bg-indigo-500/10', label: 'Inbox', sub: 'Unified messages' },
              { href: '/admin/vehicles', icon: Car, color: 'text-emerald-400', bg: 'bg-emerald-500/10', label: 'Manage Stock', sub: `${stats.totalVehicles} vehicles` },
              { href: '/admin/social', icon: Megaphone, color: 'text-amber-400', bg: 'bg-amber-500/10', label: 'Social Studio', sub: 'Create posts' },
              { href: '/admin/settings', icon: TrendingUp, color: 'text-purple-400', bg: 'bg-purple-500/10', label: 'Settings', sub: 'Configure' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/[0.04] transition-colors duration-150"
              >
                <div className={`w-8 h-8 rounded-lg ${item.bg} flex items-center justify-center shrink-0`}>
                  <item.icon className={`w-3.5 h-3.5 ${item.color}`} />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-foreground">{item.label}</div>
                  <div className="text-[11px] text-muted-foreground">{item.sub}</div>
                </div>
              </Link>
            ))}
          </div>
        </GlassPanel>

        <GlassPanel>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-foreground">Recent Vehicles</h2>
            <Link href="/admin/vehicles" className="text-xs text-primary hover:underline">
              View all
            </Link>
          </div>
          <div className="space-y-1">
            {recentVehicles.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">
                No vehicles yet. Add your first vehicle!
              </p>
            ) : (
              recentVehicles.map((vehicle) => (
                <Link
                  key={vehicle.id}
                  href={`/admin/vehicles/${vehicle.id}`}
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-white/[0.04] transition-colors duration-150"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-white/[0.04] flex items-center justify-center shrink-0">
                      <Car className="w-3.5 h-3.5 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-foreground truncate">
                        {vehicle.year} {vehicle.make} {vehicle.model}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        €{vehicle.price.toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <span className={`text-[11px] font-medium px-2 py-0.5 rounded-md ${
                    vehicle.status === 'active'
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : vehicle.status === 'sold'
                      ? 'bg-white/[0.04] text-muted-foreground'
                      : 'bg-amber-500/10 text-amber-400'
                  }`}>
                    {vehicle.status}
                  </span>
                </Link>
              ))
            )}
          </div>
        </GlassPanel>
      </div>

      {/* Data Source Notice */}
      {(siteConfig.dataSource.inventorySource as string) === 'static' && (
        <div className="glass-surface-raised p-4 flex items-start gap-3">
          <Clock className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-[13px] font-medium text-foreground">Demo Mode Active</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Using static demo data. Connect Supabase for full database functionality.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
