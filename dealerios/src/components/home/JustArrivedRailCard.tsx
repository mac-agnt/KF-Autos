'use client'

import Image from 'next/image'
import Link from 'next/link'

type JustArrivedRailCardProps = {
  href: string
  image: string
  title: string
  monthly: string
  cash: string
  chips: [string, string, string]
  className?: string
}

export default function JustArrivedRailCard({
  href,
  image,
  title,
  monthly,
  cash,
  chips,
  className,
}: JustArrivedRailCardProps) {
  return (
    <Link
      href={href}
      className={`group block w-[332px] shrink-0 rounded-2xl border border-border/80 bg-card/65 overflow-hidden transition-transform duration-200 hover:scale-[1.02] hover:border-foreground/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 ${className ?? ''}`}
      aria-label={`View ${title}`}
    >
      <div className="relative h-[208px] overflow-hidden">
        <Image
          src={image}
          alt={title}
          fill
          sizes="(max-width: 768px) 84vw, 332px"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/55 via-transparent to-transparent" />
        <span className="absolute left-3 top-3 rounded-full border border-white/25 bg-black/45 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
          Just In
        </span>
      </div>

      <div className="h-1 w-full bg-white/8">
        <span className="just-arrived-progress block h-full w-[35%] bg-primary/60" />
      </div>

      <div className="space-y-2.5 p-4">
        <p className="text-[1.38rem] leading-none font-semibold text-foreground">{monthly}</p>
        <p className="text-xs text-muted-foreground">
          Cash {cash} <span className="text-muted-foreground/80">· Estimate only</span>
        </p>

        <div className="flex flex-wrap items-center gap-1.5">
          {chips.map((chip) => (
            <span
              key={chip}
              className="rounded-full border border-border/80 bg-background/45 px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
            >
              {chip}
            </span>
          ))}
        </div>

        <p className="truncate text-sm font-medium text-foreground">{title}</p>
      </div>
    </Link>
  )
}
