import { connectDB } from '@/lib/mongodb/connect'
import Cohort from '@/lib/mongodb/models/Cohort'
import { verifyToken } from '@/lib/auth/jwt'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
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

    await connectDB()

    const cohorts = await Cohort.find({ userId: payload.userId })
      .sort({ createdAt: -1 })

    return NextResponse.json(
      { success: true, data: cohorts },
      { status: 200 }
    )
  } catch (error) {
    console.error('[v0] Get cohorts error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch cohorts' },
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
    const { name, description, filters, customColumns } = body

    if (!name) {
      return NextResponse.json(
        { error: 'Cohort name is required' },
        { status: 400 }
      )
    }

    await connectDB()

    const cohort = new Cohort({
      userId: payload.userId,
      name,
      description: description || '',
      filters: filters || [],
      customColumns: customColumns || {},
      size: 0,
    })

    await cohort.save()

    return NextResponse.json(
      { success: true, data: cohort },
      { status: 201 }
    )
  } catch (error) {
    console.error('[v0] Create cohort error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create cohort' },
      { status: 500 }
    )
  }
}
