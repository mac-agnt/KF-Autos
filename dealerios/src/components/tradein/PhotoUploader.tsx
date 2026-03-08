'use client'

import { useRef } from 'react'
import Image from 'next/image'
import { Upload, X } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface UploadItem {
  url: string
  name: string
}

interface PhotoUploaderProps {
  photos: UploadItem[]
  uploading: boolean
  onUpload: (files: FileList) => Promise<void>
  onRemove: (index: number) => void
}

export default function PhotoUploader({ photos, uploading, onUpload, onRemove }: PhotoUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  return (
    <div>
      <div
        className="rounded-xl border border-dashed border-border bg-card/40 p-4 text-center cursor-pointer hover:border-foreground/20 transition-colors"
        onClick={() => fileInputRef.current?.click()}
      >
        <Upload className="w-5 h-5 text-primary mx-auto mb-1.5" />
        <p className="text-sm font-medium text-foreground">Upload photos (max 6)</p>
        <p className="text-xs text-muted-foreground mt-1">JPG, PNG, WEBP up to 6MB each</p>
        {uploading && <p className="text-xs text-muted-foreground mt-2">Uploading...</p>}
      </div>
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        multiple
        accept="image/png,image/jpeg,image/webp"
        onChange={(event) => {
          if (event.target.files) onUpload(event.target.files)
          event.target.value = ''
        }}
      />

      {photos.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-3">
          {photos.map((photo, index) => (
            <div key={`${photo.url}-${index}`} className="relative aspect-square rounded-lg border border-border overflow-hidden">
              <Image src={photo.url} alt={photo.name} fill className="object-cover" />
              <Button
                type="button"
                size="icon"
                variant="secondary"
                className="absolute top-1 right-1 h-6 w-6"
                onClick={() => onRemove(index)}
              >
                <X className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
