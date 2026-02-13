import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const campaign_id = searchParams.get('campaign_id')

    let query = supabase
      .from('analytics_data')
      .select('*')
      .eq('user_id', user.id)

    if (campaign_id) {
      query = query.eq('campaign_id', campaign_id)
    }

    const { data, error } = await query.order('timestamp', { ascending: false })

    if (error) throw error

    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching analytics:', error)
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { campaign_id, impressions, clicks, conversions, ctr, spend } = body

    const { data, error } = await supabase
      .from('analytics_data')
      .insert({
        user_id: user.id,
        campaign_id,
        impressions,
        clicks,
        conversions,
        ctr,
        spend,
        timestamp: new Date().toISOString(),
      })
      .select()

    if (error) throw error

    return NextResponse.json(data, { status: 201 })
  } catch (error) {
    console.error('Error creating analytics record:', error)
    return NextResponse.json(
      { error: 'Failed to create analytics record' },
      { status: 500 }
    )
  }
}
