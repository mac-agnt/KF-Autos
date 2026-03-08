'use client'

interface ProviderStatusProps {
  status: {
    gmail: boolean
    outlook: boolean
    website: boolean
  }
}

function StatusDot({ connected }: { connected: boolean }) {
  return (
    <span
      className={`w-2 h-2 rounded-full shrink-0 ${
        connected ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.5)]' : 'bg-white/20'
      }`}
    />
  )
}

export default function ProviderStatus({ status }: ProviderStatusProps) {
  const anyEmail = status.gmail || status.outlook

  return (
    <div className="glass-surface !p-3">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Connected providers
        </p>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <StatusDot connected={status.gmail} />
            <span className={`text-xs ${status.gmail ? 'text-foreground' : 'text-muted-foreground/60'}`}>
              Gmail
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <StatusDot connected={status.outlook} />
            <span className={`text-xs ${status.outlook ? 'text-foreground' : 'text-muted-foreground/60'}`}>
              Outlook
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <StatusDot connected={status.website} />
            <span className={`text-xs ${status.website ? 'text-foreground' : 'text-muted-foreground/60'}`}>
              Website leads
            </span>
          </div>
        </div>

        {!anyEmail && (
          <p className="text-[11px] text-muted-foreground/70 ml-auto">
            Add Gmail or Outlook keys in <code className="text-primary/80">.env.local</code> to see real emails
          </p>
        )}
      </div>
    </div>
  )
}
