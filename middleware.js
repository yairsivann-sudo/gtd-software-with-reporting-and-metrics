import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'

/**
 * Auth Middleware for GTD Pro
 * Protects routes that require authentication and handles subscription checks
 */
export async function middleware(req) {
  const res = NextResponse.next()
  const supabase = createMiddlewareClient({ req, res })

  // Get current session
  const {
    data: { session },
    error
  } = await supabase.auth.getSession()

  const { pathname } = req.nextUrl
  const isAuthPage = pathname.startsWith('/auth')
  const isApiRoute = pathname.startsWith('/api')
  const isPublicRoute = pathname === '/' || pathname.startsWith('/_next') || pathname.startsWith('/favicon')
  
  // Protected routes that require authentication
  const protectedRoutes = [
    '/dashboard',
    '/metrics',
    '/profile',
    '/settings'
  ]

  // Pro-only routes that require active subscription
  const proOnlyRoutes = [
    '/metrics',
    '/dashboard/advanced',
    '/dashboard/reports'
  ]

  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route))
  const isProOnlyRoute = proOnlyRoutes.some(route => pathname.startsWith(route))

  // Handle auth errors
  if (error) {
    console.error('Middleware auth error:', error)
    if (isProtectedRoute) {
      const redirectUrl = new URL('/auth/signin', req.url)
      redirectUrl.searchParams.set('redirectedFrom', pathname)
      return NextResponse.redirect(redirectUrl)
    }
  }

  // Redirect authenticated users away from auth pages
  if (session && isAuthPage && !pathname.includes('/auth/callback')) {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  // Redirect unauthenticated users from protected routes
  if (!session && isProtectedRoute) {
    const redirectUrl = new URL('/auth/signin', req.url)
    redirectUrl.searchParams.set('redirectedFrom', pathname)
    return NextResponse.redirect(redirectUrl)
  }

  // Handle Pro-only routes
  if (session && isProOnlyRoute) {
    try {
      // Fetch user profile to check subscription status
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('subscription_status')
        .eq('id', session.user.id)
        .single()

      if (profileError) {
        console.error('Error fetching profile:', profileError)
        // On error, redirect to dashboard with error message
        const redirectUrl = new URL('/dashboard', req.url)
        redirectUrl.searchParams.set('error', 'profile_error')
        return NextResponse.redirect(redirectUrl)
      }

      // Check if user has active pro subscription
      const isPro = profile?.subscription_status === 'active'
      
      if (!isPro) {
        // Redirect to upgrade page or dashboard with upgrade prompt
        const redirectUrl = new URL('/dashboard', req.url)
        redirectUrl.searchParams.set('upgrade', 'required')
        redirectUrl.searchParams.set('feature', pathname.split('/').pop())
        return NextResponse.redirect(redirectUrl)
      }
    } catch (err) {
      console.error('Subscription check error:', err)
      const redirectUrl = new URL('/dashboard', req.url)
      redirectUrl.searchParams.set('error', 'subscription_check_failed')
      return NextResponse.redirect(redirectUrl)
    }
  }

  // Handle API routes
  if (isApiRoute) {
    // Allow auth callbacks and public API routes
    if (pathname.includes('/auth/callback') || pathname.includes('/health')) {
      return res
    }

    // Protect other API routes
    if (!session) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }
  }

  // Allow public routes
  if (isPublicRoute) {
    return res
  }

  // Set user ID header for authenticated requests
  if (session?.user?.id) {
    res.headers.set('x-user-id', session.user.id)
  }

  return res
}

/**
 * Middleware configuration
 * Specifies which routes the middleware should run on
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files) 
     * - favicon.ico (favicon file)
     * - public folder files
     */
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
}