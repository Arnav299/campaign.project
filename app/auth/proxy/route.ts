import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

// Helper to safely serialize auth response
function serializeAuthResponse(data: any) {
  if (!data) return null
  
  return {
    user: data.user ? {
      id: data.user.id,
      email: data.user.email,
      user_metadata: data.user.user_metadata,
      confirmed_at: data.user.confirmed_at,
    } : null,
    session: data.session ? {
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      expires_in: data.session.expires_in,
      token_type: data.session.token_type,
    } : null,
  }
}

export async function POST(request: NextRequest) {
  try {
    // Validate request body
    let body
    try {
      body = await request.json()
    } catch (e) {
      console.error('[v0] Failed to parse request body:', e)
      return NextResponse.json(
        { error: 'Invalid JSON in request body' },
        { status: 400 }
      )
    }

    const { action, email, password, options } = body

    // Validate required fields
    if (!action || !email || !password) {
      console.error('[v0] Missing required fields:', { action: !!action, email: !!email, password: !!password })
      return NextResponse.json(
        { error: 'Missing required fields: action, email, password' },
        { status: 400 }
      )
    }

    // Create Supabase client
    let supabase
    try {
      supabase = await createClient()
      console.log('[v0] Supabase client created successfully')
    } catch (clientError) {
      console.error('[v0] Failed to create Supabase client:', clientError)
      return NextResponse.json(
        { error: 'Failed to initialize authentication service' },
        { status: 500 }
      )
    }

    if (action === 'signUp') {
      try {
        console.log('[v0] Starting signup for email:', email)
        
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: options || {
            emailRedirectTo: `${request.headers.get('origin') || 'http://localhost:3000'}/auth/callback`,
          },
        })

        if (error) {
          console.error('[v0] Signup error from Supabase:', error.message)
          return NextResponse.json(
            { error: error.message || 'Sign up failed' },
            { status: 400 }
          )
        }

        console.log('[v0] Signup successful')
        const serialized = serializeAuthResponse(data)
        return NextResponse.json({ 
          success: true,
          data: serialized,
          message: 'Sign up successful. Please check your email to confirm.' 
        })
      } catch (signupError) {
        console.error('[v0] Signup exception:', signupError)
        const errorMessage = signupError instanceof Error ? signupError.message : 'Sign up failed'
        return NextResponse.json(
          { error: errorMessage },
          { status: 500 }
        )
      }
    }

    if (action === 'signIn') {
      try {
        console.log('[v0] Starting signin for email:', email)
        
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (error) {
          console.error('[v0] Signin error from Supabase:', error.message)
          return NextResponse.json(
            { error: error.message || 'Sign in failed' },
            { status: 400 }
          )
        }

        console.log('[v0] Signin successful')
        const serialized = serializeAuthResponse(data)
        return NextResponse.json({ 
          success: true,
          data: serialized,
          message: 'Sign in successful' 
        })
      } catch (signinError) {
        console.error('[v0] Signin exception:', signinError)
        const errorMessage = signinError instanceof Error ? signinError.message : 'Sign in failed'
        return NextResponse.json(
          { error: errorMessage },
          { status: 500 }
        )
      }
    }

    return NextResponse.json(
      { error: `Invalid action: ${action}. Expected 'signUp' or 'signIn'` },
      { status: 400 }
    )
  } catch (error) {
    console.error('[v0] Auth proxy error:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { error: message },
      { status: 500 }
    )
  }
}
