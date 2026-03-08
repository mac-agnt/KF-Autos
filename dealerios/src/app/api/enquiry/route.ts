import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    console.log('quick_enquiry_received', body)

    return NextResponse.json({
      success: true,
      message: 'Enquiry received',
    })
  } catch (error) {
    console.error('quick_enquiry_error', error)
    return NextResponse.json(
      { success: false, message: 'Unable to process enquiry' },
      { status: 500 }
    )
  }
}
