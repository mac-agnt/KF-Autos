import { NextRequest, NextResponse } from 'next/server'

type VehicleInput = {
  make: string
  model: string
  variant?: string
  year: number
  price: number
  originalPrice?: number
  mileage: number
  fuel: string
  transmission: string
  bodyType: string
  color?: string
  doors?: number
  seats?: number
  engineSize?: string
  co2?: number
  owners?: number
  condition: string
  features?: string[]
  warranty?: string
  evRangeKm?: number
  batteryKwh?: number
  drivetrain?: string
}

function buildPrompt(v: VehicleInput): string {
  const lines: string[] = []
  lines.push(`${v.year} ${v.make} ${v.model}${v.variant ? ` ${v.variant}` : ''}`)
  lines.push(`Condition: ${v.condition}`)
  lines.push(`Price: €${v.price.toLocaleString()}`)
  if (v.originalPrice) lines.push(`Was: €${v.originalPrice.toLocaleString()}`)
  lines.push(`Mileage: ${v.mileage.toLocaleString()} km`)
  lines.push(`Fuel: ${v.fuel} | Transmission: ${v.transmission} | Body: ${v.bodyType}`)
  if (v.color) lines.push(`Color: ${v.color}`)
  if (v.doors) lines.push(`Doors: ${v.doors}`)
  if (v.seats) lines.push(`Seats: ${v.seats}`)
  if (v.engineSize) lines.push(`Engine: ${v.engineSize}`)
  if (v.co2) lines.push(`CO2: ${v.co2} g/km`)
  if (v.owners) lines.push(`Previous owners: ${v.owners}`)
  if (v.warranty) lines.push(`Warranty: ${v.warranty}`)

  if (v.fuel === 'Electric' || v.fuel === 'Plug-in Hybrid') {
    if (v.evRangeKm) lines.push(`EV range: ${v.evRangeKm} km`)
    if (v.batteryKwh) lines.push(`Battery: ${v.batteryKwh} kWh`)
    if (v.drivetrain) lines.push(`Drivetrain: ${v.drivetrain}`)
  }

  if (v.features && v.features.length > 0) {
    lines.push(`Features: ${v.features.join(', ')}`)
  }

  return lines.join('\n')
}

function templateFallback(v: VehicleInput): string {
  const title = `${v.year} ${v.make} ${v.model}${v.variant ? ` ${v.variant}` : ''}`
  const parts = [
    `Presenting this ${v.condition} ${title} with ${v.mileage.toLocaleString()} km on the clock.`,
    `Powered by a ${v.fuel.toLowerCase()} ${v.engineSize || ''} engine with ${v.transmission.toLowerCase()} transmission, this ${v.bodyType.toLowerCase()} offers a great driving experience.`,
    v.color ? `Finished in ${v.color}.` : '',
    v.features && v.features.length > 0
      ? `Key features include ${v.features.slice(0, 5).join(', ')}.`
      : '',
    v.warranty ? `Comes with ${v.warranty}.` : '',
    `Priced at €${v.price.toLocaleString()}. Finance options and trade-ins welcome. Contact us today to arrange a viewing.`,
  ]
  return parts.filter(Boolean).join(' ')
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as VehicleInput

    if (!body.make || !body.model) {
      return NextResponse.json({ error: 'Make and model are required' }, { status: 400 })
    }

    const groqKey = process.env.GROQ_API_KEY

    if (!groqKey) {
      return NextResponse.json({
        description: templateFallback(body),
        source: 'template',
      })
    }

    const vehicleInfo = buildPrompt(body)

    const systemPrompt = `You are a professional car dealership copywriter in Ireland. Write engaging, persuasive vehicle descriptions for online listings. Keep the tone confident but not pushy. Mention key selling points, condition, and value. Do NOT invent features or specs not provided. Write 3-4 short paragraphs. Do not include the price in the description—it's shown separately on the listing. Do not use markdown formatting.`

    const userPrompt = `Write a dealership listing description for this vehicle:\n\n${vehicleInfo}`

    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${groqKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 500,
      }),
    })

    if (!res.ok) {
      const errBody = await res.text()
      console.error('[Groq] API error:', res.status, errBody)
      return NextResponse.json({
        description: templateFallback(body),
        source: 'template',
        warning: 'AI generation failed, using template instead.',
      })
    }

    const data = await res.json()
    const description = data.choices?.[0]?.message?.content?.trim()

    if (!description) {
      return NextResponse.json({
        description: templateFallback(body),
        source: 'template',
        warning: 'AI returned empty response, using template instead.',
      })
    }

    return NextResponse.json({
      description,
      source: 'ai',
    })
  } catch (error) {
    console.error('[generate-description] error:', error)
    return NextResponse.json(
      { error: 'Failed to generate description' },
      { status: 500 }
    )
  }
}
