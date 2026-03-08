import { NextRequest, NextResponse } from 'next/server'

type GenerateInput = {
  vehicleId: string
  vehicleUrl: string
  imageUrl?: string
  imageBase64?: string
  vehicleTitle?: string
  price?: number
  reg?: string
}

const PLATFORM_COPY = {
  x: (title: string, url: string) =>
    `${title}\n\nExcellent condition\nFlexible finance available\nTrade-ins welcome\n\n${url}\n\n#UsedCars #Ireland #CarDeal`,
  facebook: (title: string, url: string) =>
    `${title}\n- Competitive pricing\n- Finance options available\n- Trade-ins accepted\n\nView full details: ${url}\n\n#PremierMotors #UsedCarsIreland #CarSales`,
  linkedin: (title: string, url: string) =>
    `${title}\nA quality vehicle prepared for immediate sale.\n- Clear pricing\n- Finance support available\n- Trade-in options\n\nListing: ${url}\n\n#Automotive #Dealership #CustomerExperience`,
  instagram: (title: string, url: string) =>
    `${title}\nReady for your next drive.\nFinance and trade-in options available.\n\nSee listing via bio link or direct: ${url}\n\n#PremierMotors #CarDealer #UsedCars #Auto`,
} as const

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as GenerateInput

    if (!body.vehicleId || !body.vehicleUrl || (!body.imageUrl && !body.imageBase64)) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const baseImage = body.imageUrl || body.imageBase64 || ''
    const title = body.vehicleTitle || 'Vehicle listing'

    const variants = [
      { id: 'clean-tag', imageUrl: baseImage, label: 'Corner tag + price' },
      { id: 'dark-gradient', imageUrl: baseImage, label: 'Dark gradient + title' },
      { id: 'chip-specs', imageUrl: baseImage, label: 'Border + spec chips' },
      { id: 'ribbon', imageUrl: baseImage, label: 'Approved/EV ribbon' },
    ]

    return NextResponse.json({
      variants,
      captions: {
        x: PLATFORM_COPY.x(title, body.vehicleUrl),
        facebook: PLATFORM_COPY.facebook(title, body.vehicleUrl),
        linkedin: PLATFORM_COPY.linkedin(title, body.vehicleUrl),
        instagram: PLATFORM_COPY.instagram(title, body.vehicleUrl),
      },
    })
  } catch (error) {
    console.error('social_generate_error', error)
    return NextResponse.json({ error: 'Failed to generate social content' }, { status: 500 })
  }
}
