import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    // Validate request body
    let body
    try {
      body = await request.json()
    } catch (e) {
      return NextResponse.json(
        { error: 'Invalid JSON in request body' },
        { status: 400 }
      )
    }

    const { action, email, password, options } = body

    // Validate required fields
    if (!action || !email || !password) {
      return NextResponse.json(
        { error: 'Missing required fields: action, email, password' },
        { status: 400 }
      )
    }

    // Create Supabase client
    let supabase
    try {
      supabase = await createClient()
    } catch (clientError) {
      console.error('[v0] Failed to create Supabase client:', clientError)
      return NextResponse.json(
        { error: 'Failed to initialize authentication service' },
        { status: 500 }
      )
    }

    if (action === 'signUp') {
      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: options || {
            emailRedirectTo: `${request.headers.get('origin') || 'http://localhost:3000'}/auth/callback`,
          },
        })

        if (error) {
          console.error('[v0] Signup error:', error)
          return NextResponse.json(
            { error: error.message || 'Sign up failed' },
            { status: 400 }
          )
        }

        return NextResponse.json({ 
          data,
          message: 'Sign up successful. Please check your email to confirm.' 
        })
      } catch (signupError) {
        console.error('[v0] Signup exception:', signupError)
        return NextResponse.json(
          { error: signupError instanceof Error ? signupError.message : 'Sign up failed' },
          { status: 500 }
        )
      }
    }

    if (action === 'signIn') {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (error) {
          console.error('[v0] Signin error:', error)
          return NextResponse.json(
            { error: error.message || 'Sign in failed' },
            { status: 400 }
          )
        }

        return NextResponse.json({ 
          data,
          message: 'Sign in successful' 
        })
      } catch (signinError) {
        console.error('[v0] Signin exception:', signinError)
        return NextResponse.json(
          { error: signinError instanceof Error ? signinError.message : 'Sign in failed' },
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
