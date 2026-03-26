import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

/**
 * Supabase Auth Callback Route Handler
 * Handles OAuth callbacks and email confirmations from Supabase Auth
 */
export async function GET(request) {
  try {
    const requestUrl = new URL(request.url)
    const code = requestUrl.searchParams.get('code')
    const next = requestUrl.searchParams.get('next') ?? '/dashboard'
    const error = requestUrl.searchParams.get('error')
    const errorDescription = requestUrl.searchParams.get('error_description')

    // Handle OAuth errors
    if (error) {
      console.error('Auth callback error:', error, errorDescription)
      return NextResponse.redirect(
        new URL(`/auth/error?error=${encodeURIComponent(error)}&description=${encodeURIComponent(errorDescription || '')}&next=${encodeURIComponent(next)}`, requestUrl.origin)
      )
    }

    // Handle missing auth code
    if (!code) {
      console.error('No auth code provided in callback')
      return NextResponse.redirect(
        new URL(`/auth/error?error=no_code&description=No authorization code provided&next=${encodeURIComponent(next)}`, requestUrl.origin)
      )
    }

    const supabase = createRouteHandlerClient({ cookies })

    // Exchange code for session
    const { data: authData, error: authError } = await supabase.auth.exchangeCodeForSession(code)
    
    if (authError) {
      console.error('Error exchanging code for session:', authError)
      return NextResponse.redirect(
        new URL(`/auth/error?error=exchange_failed&description=${encodeURIComponent(authError.message)}&next=${encodeURIComponent(next)}`, requestUrl.origin)
      )
    }

    if (!authData?.user) {
      console.error('No user data after successful auth exchange')
      return NextResponse.redirect(
        new URL(`/auth/error?error=no_user&description=Authentication succeeded but no user data received&next=${encodeURIComponent(next)}`, requestUrl.origin)
      )
    }

    // Check if profile exists
    const { data: existingProfile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authData.user.id)
      .single()

    // Create profile if it doesn't exist
    if (!existingProfile && profileError?.code === 'PGRST116') {
      const newProfile = {
        id: authData.user.id,
        full_name: authData.user.user_metadata?.full_name || 
                  authData.user.user_metadata?.name || 
                  authData.user.email?.split('@')[0] || 
                  'User',
        email: authData.user.email,
        avatar_url: authData.user.user_metadata?.avatar_url || 
                   authData.user.user_metadata?.picture || null,
        subscription_status: 'free',
        subscription_tier: 'free',
        trial_ends_at: null,
        stripe_customer_id: null,
        preferences: {
          theme: 'light',
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          notifications: {
            email: true,
            browser: true,
            daily_review: true,
            weekly_review: true
          },
          gtd_settings: {
            default_context: '@computer',
            auto_process_inbox: false,
            weekly_review_day: 'friday',
            capture_method: 'quick_add'
          }
        },
        onboarding_completed: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }

      const { error: insertError } = await supabase
        .from('profiles')
        .insert([newProfile])

      if (insertError) {
        console.error('Error creating user profile:', insertError)
        // Continue anyway - user can still use the app
      } else {
        // Create default contexts for new user
        const defaultContexts = [
          { name: '@calls', description: 'Phone calls to make', user_id: authData.user.id },
          { name: '@computer', description: 'Tasks requiring computer', user_id: authData.user.id },
          { name: '@errands', description: 'Things to do while out', user_id: authData.user.id },
          { name: '@home', description: 'Tasks to do at home', user_id: authData.user.id },
          { name: '@office', description: 'Tasks to do at work', user_id: authData.user.id },
          { name: '@online', description: 'Internet-based tasks', user_id: authData.user.id },
          { name: '@waiting', description: 'Waiting for others', user_id: authData.user.id },
          { name: '@read', description: 'Reading material', user_id: authData.user.id }
        ]

        const { error: contextsError } = await supabase
          .from('contexts')
          .insert(defaultContexts)

        if (contextsError) {
          console.error('Error creating default contexts:', contextsError)
        }

        // Create a welcome task
        const welcomeTask = {
          user_id: authData.user.id,
          title: 'Welcome to GTD Pro! Complete your setup',
          description: 'Explore your dashboard, set up your first project, and customize your contexts. Check out the metrics page to see your productivity insights.',
          status: 'inbox',
          priority: 'high',
          context: '@computer',
          energy_required: 'high',
          time_estimate: 15,
          tags: ['setup', 'onboarding'],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }

        const { error: taskError } = await supabase
          .from('tasks')
          .insert([welcomeTask])

        if (taskError) {
          console.error('Error creating welcome task:', taskError)
        }
      }
    } else if (profileError && profileError.code !== 'PGRST116') {
      console.error('Error checking user profile:', profileError)
    }

    // Update last sign in
    if (existingProfile) {
      await supabase
        .from('profiles')
        .update({ 
          updated_at: new Date().toISOString(),
          last_sign_in_at: new Date().toISOString()
        })
        .eq('id', authData.user.id)
    }

    // Redirect to intended destination or dashboard
    const redirectUrl = new URL(next, requestUrl.origin)
    
    // Add success parameter for UI feedback
    redirectUrl.searchParams.set('auth_success', 'true')
    
    console.log(`Auth callback successful for user: ${authData.user.email}, redirecting to: ${next}`)
    
    return NextResponse.redirect(redirectUrl)

  } catch (error) {
    console.error('Unexpected error in auth callback:', error)
    
    const requestUrl = new URL(request.url)
    const next = requestUrl.searchParams.get('next') ?? '/dashboard'
    
    return NextResponse.redirect(
      new URL(`/auth/error?error=unexpected&description=${encodeURIComponent(error.message || 'An unexpected error occurred')}&next=${encodeURIComponent(next)}`, requestUrl.origin)
    )
  }
}

/**
 * Handle POST requests (if needed for custom auth flows)
 */
export async function POST(request) {
  try {
    const body = await request.json()
    const { type, ...data } = body

    const supabase = createRouteHandlerClient({ cookies })

    switch (type) {
      case 'refresh_session': {
        const { data: sessionData, error } = await supabase.auth.refreshSession()
        
        if (error) {
          return NextResponse.json(
            { error: 'Failed to refresh session', details: error.message },
            { status: 401 }
          )
        }

        return NextResponse.json({ 
          success: true, 
          session: sessionData.session,
          user: sessionData.user 
        })
      }

      case 'update_profile': {
        const { data: { user }, error: userError } = await supabase.auth.getUser()
        
        if (userError || !user) {
          return NextResponse.json(
            { error: 'Unauthorized' },
            { status: 401 }
          )
        }

        const { error: updateError } = await supabase
          .from('profiles')
          .update({
            ...data,
            updated_at: new Date().toISOString()
          })
          .eq('id', user.id)

        if (updateError) {
          return NextResponse.json(
            { error: 'Failed to update profile', details: updateError.message },
            { status: 400 }
          )
        }

        return NextResponse.json({ success: true })
      }

      default:
        return NextResponse.json(
          { error: 'Invalid request type' },
          { status: 400 }
        )
    }

  } catch (error) {
    console.error('Error in auth callback POST:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    )
  }
}