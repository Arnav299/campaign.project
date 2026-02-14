import { connectDB } from '@/lib/mongodb/connect'
import Campaign from '@/lib/mongodb/models/Campaign'
import { verifyToken } from '@/lib/auth/jwt'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    // Get token from cookie
    const token = request.cookies.get('auth-token')?.value
    
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const payload = verifyToken(token)
    if (!payload) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      )
    }

    await connectDB()

    const campaigns = await Campaign.find({ userId: payload.userId })
      .populate('cohortId')
      .sort({ createdAt: -1 })

    return NextResponse.json(
      { success: true, data: campaigns },
      { status: 200 }
    )
  } catch (error) {
    console.error('[v0] Get campaigns error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch campaigns' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value
    
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const payload = verifyToken(token)
    if (!payload) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { name, description, cohortId, status, budget, startDate, endDate } = body

    if (!name) {
      return NextResponse.json(
        { error: 'Campaign name is required' },
        { status: 400 }
      )
    }

    await connectDB()

    const campaign = new Campaign({
      userId: payload.userId,
      name,
      description: description || '',
      cohortId: cohortId || null,
      status: status || 'draft',
      budget: budget || 0,
      startDate: startDate || new Date(),
      endDate: endDate || null,
    })

    await campaign.save()

    return NextResponse.json(
      { success: true, data: campaign },
      { status: 201 }
    )
  } catch (error) {
    console.error('[v0] Create campaign error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create campaign' },
      { status: 500 }
    )
  }
}
