'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Badge } from '@/components/ui/badge'
import { formatEUR } from '@/lib/format'
import { getGalleryImages } from '@/lib/vehicle-images'

interface VehicleGalleryProps {
  images: string[]
  image?: string
  title: string
  isNew?: boolean
  discountAmount?: number
}

export default function VehicleGallery({ images, image, title, isNew, discountAmount = 0 }: VehicleGalleryProps) {
  const gallery = getGalleryImages({ images, image })
  const [activeImage, setActiveImage] = useState(0)

  return (
    <div>
      <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-border bg-card">
        <Image
          src={gallery[activeImage]}
          alt={`${title} photo ${activeImage + 1}`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 65vw"
          className="object-cover"
        />
        <div className="absolute top-4 left-4 flex gap-2">
          {isNew && <Badge variant="new">New</Badge>}
          {discountAmount > 0 && <Badge variant="sale">Save {formatEUR(discountAmount)}</Badge>}
        </div>
      </div>

      {gallery.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {gallery.slice(0, 5).map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActiveImage(index)}
              className={`relative aspect-[4/3] overflow-hidden rounded-lg border transition-colors ${
                activeImage === index ? 'border-primary' : 'border-border hover:border-foreground/20'
              }`}
              aria-label={`View image ${index + 1}`}
            >
              <Image
                src={image}
                alt={`${title} thumbnail ${index + 1}`}
                fill
                sizes="120px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
