import { promises as fs } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const thisFile = fileURLToPath(import.meta.url)
const thisDir = path.dirname(thisFile)
const projectRoot = path.resolve(thisDir, '..')
const inventoryPath = path.join(projectRoot, 'src', 'data', 'inventory.ts')
const outputRoot = path.join(projectRoot, 'public', 'vehicles')

const USER_AGENT = 'Cariso25M-placeholder-fetcher/1.0 (contact: dev@local)'

const PAGE_HINTS_BY_SLUG: Record<string, string[]> = {
  'bmw-3-series-2020-1': ['BMW 3 Series (G20)', 'BMW 3 Series'],
  'hyundai-tucson-2023-1': ['Hyundai Tucson (NX4)', 'Hyundai Tucson'],
  'new-hyundai-tucson-2024': ['Hyundai Tucson (NX4)', 'Hyundai Tucson'],
  'vw-id4-2022-1': ['Volkswagen ID.4'],
  'tesla-model3-2021-1': ['Tesla Model 3'],
  'mg-zs-ev-2022-1': ['MG ZS EV'],
  'kia-eniro-2021-1': ['Kia Niro'],
  'hyundai-ioniq5-2023-1': ['Hyundai Ioniq 5'],
  'new-hyundai-ioniq6-2024': ['Hyundai Ioniq 6'],
}

type VehicleRef = {
  id: string
  make: string
  model: string
}

const downloadedByUrl = new Map<string, Buffer>()
const downloadedByMake = new Map<string, Buffer>()
let anyDownloaded: Buffer | null = null

function parseVehicles(source: string): VehicleRef[] {
  const blocks = source.match(/\{[\s\S]*?id:\s*"[^"]+"[\s\S]*?\n\s*\},?/g) ?? []
  const vehicles: VehicleRef[] = []
  for (const block of blocks) {
    const idMatch = block.match(/id:\s*"([^"]+)"/)
    const makeMatch = block.match(/make:\s*"([^"]+)"/)
    const modelMatch = block.match(/model:\s*"([^"]+)"/)
    if (!idMatch || !makeMatch || !modelMatch) continue
    vehicles.push({
      id: idMatch[1],
      make: makeMatch[1],
      model: modelMatch[1],
    })
  }
  return vehicles
}

async function downloadBuffer(url: string): Promise<Buffer> {
  const response = await fetch(url, {
    headers: {
      'User-Agent': USER_AGENT,
    },
    redirect: 'follow',
  })
  if (!response.ok) {
    throw new Error(`Failed ${response.status} for ${url}`)
  }
  const arrayBuffer = await response.arrayBuffer()
  return Buffer.from(arrayBuffer)
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: {
      'User-Agent': USER_AGENT,
      accept: 'application/json',
    },
  })
  if (!response.ok) {
    throw new Error(`Request failed ${response.status}: ${url}`)
  }
  return response.json() as Promise<T>
}

async function wikipediaSearchTitle(query: string): Promise<string | null> {
  const url = `https://en.wikipedia.org/w/api.php?action=opensearch&limit=1&namespace=0&format=json&search=${encodeURIComponent(query)}`
  const data = await fetchJson<[string, string[], string[], string[]]>(url)
  return data[1]?.[0] || null
}

async function wikipediaImageUrlFromTitle(title: string): Promise<string | null> {
  const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`
  const summary = await fetchJson<{
    originalimage?: { source?: string }
    thumbnail?: { source?: string }
  }>(summaryUrl)
  const source = summary.thumbnail?.source || summary.originalimage?.source
  if (!source) return null
  return source
}

async function resolveWikimediaImageUrl(vehicle: VehicleRef): Promise<string | null> {
  const hintedTitles = PAGE_HINTS_BY_SLUG[vehicle.id] || []
  const searchQueries = [
    ...hintedTitles,
    `${vehicle.make} ${vehicle.model}`,
    `${vehicle.make} ${vehicle.model} car`,
    vehicle.make,
  ]

  for (const query of searchQueries) {
    try {
      const title = hintedTitles.includes(query) ? query : await wikipediaSearchTitle(query)
      if (!title) continue
      const imageUrl = await wikipediaImageUrlFromTitle(title)
      if (imageUrl) return imageUrl
    } catch {
      // Try next query.
    }
  }
  return null
}

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms))
}

async function copyFallbackHeroToVehicle(slug: string) {
  const fallback = path.join(projectRoot, 'public', 'placeholder-car.jpg')
  const targetDir = path.join(outputRoot, slug)
  await fs.mkdir(targetDir, { recursive: true })
  await fs.copyFile(fallback, path.join(targetDir, '1.jpg'))
}

async function copyDownloadedFallback(slug: string, buffer: Buffer) {
  const targetDir = path.join(outputRoot, slug)
  await fs.mkdir(targetDir, { recursive: true })
  await fs.writeFile(path.join(targetDir, '1.jpg'), buffer)
}

function isImageBuffer(buffer: Buffer): boolean {
  if (!buffer || buffer.length < 8) return false
  const jpeg = buffer[0] === 0xff && buffer[1] === 0xd8
  const png = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47
  const webp = buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP'
  return jpeg || png || webp
}

async function downloadWithRetries(url: string, retries = 2): Promise<Buffer> {
  const cached = downloadedByUrl.get(url)
  if (cached) return cached

  let lastError: unknown
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const buffer = await downloadBuffer(url)
      if (!isImageBuffer(buffer)) throw new Error('Downloaded payload is not an image')
      downloadedByUrl.set(url, buffer)
      return buffer
    } catch (error) {
      lastError = error
      if (attempt < retries) await sleep(350 * (attempt + 1))
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Image download failed')
}

async function writeVehicleImage(slug: string, buffer: Buffer) {
  const slugDir = path.join(outputRoot, slug)
  await fs.mkdir(slugDir, { recursive: true })
  await fs.writeFile(path.join(slugDir, '1.jpg'), buffer)
}

async function run() {
  const inventorySource = await fs.readFile(inventoryPath, 'utf8')
  const vehicles = parseVehicles(inventorySource)

  if (!vehicles.length) {
    throw new Error('No vehicles found in inventory source.')
  }

  await fs.mkdir(outputRoot, { recursive: true })

  for (const vehicle of vehicles) {
    try {
      const imageUrl = await resolveWikimediaImageUrl(vehicle)
      if (!imageUrl) {
        const byMake = downloadedByMake.get(vehicle.make.toLowerCase())
        if (byMake) {
          await copyDownloadedFallback(vehicle.id, byMake)
          console.log(`Copied same-make fallback for ${vehicle.id}`)
        } else if (anyDownloaded) {
          await copyDownloadedFallback(vehicle.id, anyDownloaded)
          console.log(`Copied global fallback for ${vehicle.id}`)
        } else {
          await copyFallbackHeroToVehicle(vehicle.id)
          console.log(`Copied local fallback for ${vehicle.id}`)
        }
      } else {
        const imageBuffer = await downloadWithRetries(imageUrl, 2)
        await writeVehicleImage(vehicle.id, imageBuffer)
        downloadedByMake.set(vehicle.make.toLowerCase(), imageBuffer)
        if (!anyDownloaded) anyDownloaded = imageBuffer
        console.log(`Saved /public/vehicles/${vehicle.id}/1.jpg from ${imageUrl}`)
      }
    } catch (error) {
      console.error(`Failed for ${vehicle.id}:`, error)
      const byMake = downloadedByMake.get(vehicle.make.toLowerCase())
      if (byMake) {
        await copyDownloadedFallback(vehicle.id, byMake)
        console.log(`Copied same-make fallback for ${vehicle.id} after error`)
      } else if (anyDownloaded) {
        await copyDownloadedFallback(vehicle.id, anyDownloaded)
        console.log(`Copied global fallback for ${vehicle.id} after error`)
      } else {
        await copyFallbackHeroToVehicle(vehicle.id)
        console.log(`Copied local fallback for ${vehicle.id} after error`)
      }
    }
    await sleep(260)
  }
}

run().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
