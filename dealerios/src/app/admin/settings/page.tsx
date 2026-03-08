'use client'

import { useState } from 'react'
import {
  Save,
  Loader2,
  Building2,
  Phone,
  MapPin,
  Clock,
  Palette,
  Globe,
  Database,
  AlertCircle,
  CheckCircle
} from 'lucide-react'
import { siteConfig } from '@/config/site.config'
import { isSupabaseConfigured } from '@/lib/supabase'
import SectionHeader from '@/components/admin/ui/SectionHeader'
import GlassPanel from '@/components/admin/ui/GlassPanel'

export default function SettingsPage() {
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const [settings, setSettings] = useState({
    name: siteConfig.dealership.name,
    tradingName: siteConfig.dealership.tradingName,
    tagline: siteConfig.dealership.tagline,
    description: siteConfig.dealership.description,
    phone: siteConfig.contact.phone,
    email: siteConfig.contact.email,
    whatsapp: siteConfig.contact.whatsapp,
    street: siteConfig.address.street,
    area: siteConfig.address.area,
    city: siteConfig.address.city,
    county: siteConfig.address.county,
    postcode: siteConfig.address.postcode,
    weekday: siteConfig.hours.weekday,
    saturday: siteConfig.hours.saturday,
    sunday: siteConfig.hours.sunday,
    facebook: siteConfig.social.facebook,
    instagram: siteConfig.social.instagram,
    twitter: siteConfig.social.twitter,
  })

  function updateSetting(key: string, value: string) {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  async function handleSave() {
    setIsSaving(true)
    setMessage(null)
    await new Promise(resolve => setTimeout(resolve, 1000))
    setMessage({
      type: 'success',
      text: 'Settings would be saved here. Edit site.config.ts for permanent changes in demo mode.'
    })
    setIsSaving(false)
  }

  const supabaseConfigured = isSupabaseConfigured()

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <SectionHeader
        title="Settings"
        subtitle="Manage your dealership settings and configuration"
        actions={
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="glass-btn glass-btn-primary h-9 px-4 text-[13px] disabled:opacity-40"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                Save Settings
              </>
            )}
          </button>
        }
      />

      {/* Connection Status */}
      <GlassPanel>
        <h2 className="text-sm font-semibold flex items-center gap-2 mb-3">
          <Database className="w-4 h-4 text-muted-foreground" />
          Database Connection
        </h2>
        <div className="flex items-center gap-2.5">
          {supabaseConfigured ? (
            <>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-medium text-emerald-400">Connected to Supabase</span>
            </>
          ) : (
            <>
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="text-xs font-medium text-amber-400">Demo Mode (No Database)</span>
            </>
          )}
        </div>
        {!supabaseConfigured && (
          <p className="text-xs text-muted-foreground mt-2">
            Configure Supabase in your .env.local file to enable database features.
          </p>
        )}
      </GlassPanel>

      {/* Dealership Info */}
      <GlassPanel>
        <h2 className="text-sm font-semibold flex items-center gap-2 mb-4">
          <Building2 className="w-4 h-4 text-muted-foreground" />
          Dealership Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SettingsField label="Business Name" value={settings.name} onChange={(v) => updateSetting('name', v)} />
          <SettingsField label="Trading Name" value={settings.tradingName} onChange={(v) => updateSetting('tradingName', v)} />
        </div>
        <div className="mt-4">
          <SettingsField label="Tagline" value={settings.tagline} onChange={(v) => updateSetting('tagline', v)} />
        </div>
        <div className="mt-4">
          <label className="text-xs text-muted-foreground font-medium block mb-1.5">Description</label>
          <textarea
            rows={3}
            value={settings.description}
            onChange={(e) => updateSetting('description', e.target.value)}
            className="w-full rounded-xl p-3 text-[13px] text-foreground bg-white/[0.03] border border-white/[0.08] resize-none focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/15 transition-colors placeholder:text-muted-foreground"
          />
        </div>
      </GlassPanel>

      {/* Contact */}
      <GlassPanel>
        <h2 className="text-sm font-semibold flex items-center gap-2 mb-4">
          <Phone className="w-4 h-4 text-muted-foreground" />
          Contact Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SettingsField label="Phone" value={settings.phone} onChange={(v) => updateSetting('phone', v)} />
          <SettingsField label="Email" value={settings.email} onChange={(v) => updateSetting('email', v)} type="email" />
          <SettingsField label="WhatsApp" value={settings.whatsapp} onChange={(v) => updateSetting('whatsapp', v)} />
        </div>
      </GlassPanel>

      {/* Address */}
      <GlassPanel>
        <h2 className="text-sm font-semibold flex items-center gap-2 mb-4">
          <MapPin className="w-4 h-4 text-muted-foreground" />
          Address
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SettingsField label="Street" value={settings.street} onChange={(v) => updateSetting('street', v)} />
          <SettingsField label="Area" value={settings.area} onChange={(v) => updateSetting('area', v)} />
          <SettingsField label="City" value={settings.city} onChange={(v) => updateSetting('city', v)} />
          <SettingsField label="County" value={settings.county} onChange={(v) => updateSetting('county', v)} />
          <SettingsField label="Postcode / Eircode" value={settings.postcode} onChange={(v) => updateSetting('postcode', v)} />
        </div>
      </GlassPanel>

      {/* Hours */}
      <GlassPanel>
        <h2 className="text-sm font-semibold flex items-center gap-2 mb-4">
          <Clock className="w-4 h-4 text-muted-foreground" />
          Opening Hours
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SettingsField label="Weekday" value={settings.weekday} onChange={(v) => updateSetting('weekday', v)} />
          <SettingsField label="Saturday" value={settings.saturday} onChange={(v) => updateSetting('saturday', v)} />
          <SettingsField label="Sunday" value={settings.sunday} onChange={(v) => updateSetting('sunday', v)} />
        </div>
      </GlassPanel>

      {/* Social */}
      <GlassPanel>
        <h2 className="text-sm font-semibold flex items-center gap-2 mb-4">
          <Globe className="w-4 h-4 text-muted-foreground" />
          Social Media
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SettingsField label="Facebook URL" value={settings.facebook} onChange={(v) => updateSetting('facebook', v)} />
          <SettingsField label="Instagram URL" value={settings.instagram} onChange={(v) => updateSetting('instagram', v)} />
          <SettingsField label="Twitter URL" value={settings.twitter} onChange={(v) => updateSetting('twitter', v)} />
        </div>
      </GlassPanel>

      {/* Theme */}
      <div className="glass-surface-raised p-4">
        <h2 className="text-sm font-semibold flex items-center gap-2 mb-3">
          <Palette className="w-4 h-4 text-muted-foreground" />
          Theme & Branding
        </h2>
        <p className="text-xs text-muted-foreground mb-4">
          Theme settings are configured in <code className="bg-white/[0.06] px-1.5 py-0.5 rounded text-[11px]">site.config.ts</code>
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-muted-foreground">Primary Color:</span>
            <div className="flex items-center gap-2 mt-1">
              <div
                className="w-5 h-5 rounded-full border border-white/[0.12]"
                style={{ backgroundColor: `hsl(${siteConfig.branding.primaryColor})` }}
              />
              <span className="text-foreground">{siteConfig.branding.primaryColor}</span>
            </div>
          </div>
          <div>
            <span className="text-muted-foreground">Theme:</span>
            <div className="mt-1 capitalize text-foreground">{siteConfig.branding.themePreset}</div>
          </div>
          <div>
            <span className="text-muted-foreground">Currency:</span>
            <div className="mt-1 text-foreground">{siteConfig.regional.currencySymbol} ({siteConfig.regional.currency})</div>
          </div>
          <div>
            <span className="text-muted-foreground">Locale:</span>
            <div className="mt-1 text-foreground">{siteConfig.regional.locale}</div>
          </div>
        </div>
      </div>

      {/* Message */}
      {message && (
        <div className={`flex items-start gap-3 p-4 rounded-xl ${
          message.type === 'success'
            ? 'bg-emerald-500/10 border border-emerald-500/20'
            : 'bg-red-500/10 border border-red-500/20'
        }`}>
          {message.type === 'success' ? (
            <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
          )}
          <p className={`text-xs ${message.type === 'success' ? 'text-emerald-400' : 'text-red-400'}`}>
            {message.text}
          </p>
        </div>
      )}

      {/* Help */}
      <p className="text-[11px] text-muted-foreground text-center pb-6">
        In demo mode, settings are not persisted. Edit <code className="bg-white/[0.06] px-1 py-0.5 rounded">src/config/site.config.ts</code> for permanent changes.
      </p>
    </div>
  )
}

function SettingsField({
  label,
  value,
  onChange,
  type = 'text',
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
}) {
  return (
    <div>
      <label className="text-xs text-muted-foreground font-medium block mb-1.5">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="glass-input"
      />
    </div>
  )
}
