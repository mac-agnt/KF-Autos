type VehicleImageShape = {
  images?: string[] | null
  image?: string | null
}

const FALLBACK_VEHICLE_IMAGE = '/1920-1065.avif'

function normalizeImagePath(value: string | null | undefined): string | null {
  if (!value) return null
  const trimmed = value.trim()
  if (!trimmed) return null
  if (trimmed.toLowerCase() === 'image') return null
  if (trimmed === '/placeholder-car.jpg' || trimmed === '/vehicles/placeholder-car.jpg') return null
  return trimmed
}

export function getGalleryImages(vehicle: VehicleImageShape): string[] {
  const normalizedFromArray = (vehicle.images || [])
    .map((value) => normalizeImagePath(value))
    .filter((value): value is string => Boolean(value))

  if (normalizedFromArray.length > 0) return normalizedFromArray

  const single = normalizeImagePath(vehicle.image)
  return single ? [single] : [FALLBACK_VEHICLE_IMAGE]
}

export function getPrimaryImage(vehicle: VehicleImageShape): string {
  return getGalleryImages(vehicle)[0] || FALLBACK_VEHICLE_IMAGE
}

export { FALLBACK_VEHICLE_IMAGE }
