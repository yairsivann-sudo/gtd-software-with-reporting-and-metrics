import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { BarChart3, Home, Settings, CreditCard, LogOut, Menu, X, Target, Calendar, CheckCircle, TrendingUp } from 'lucide-react'

export default async function DashboardLayout({ children }) {
  const supabase = createServerComponentClient({ cookies })
  
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session) {
    redirect('/auth/signin')
  }

  // Fetch user profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', session.user.id)
    .single()

  const isPro = profile?.subscription_status === 'active'
  const userName = profile?.full_name || session.user.email?.split('@')[0] || 'User'
  const userEmail = session.user.email

  const handleSignOut = async () => {
    'use server'
    const supabase = createServerComponentClient({ cookies })
    await supabase.auth.signOut()
    redirect('/')
  }

  const navigationItems = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: Home,
      description: 'Overview and tasks'
    },
    {
      name: 'Metrics',
      href: '/metrics',
      icon: BarChart3,
      description: 'Analytics and reports',
      isPro: true
    },
    {
      name: 'Projects',
      href: '/dashboard/projects',
      icon: Target,
      description: 'Manage projects'
    },
    {
      name: 'Calendar',
      href: '/dashboard/calendar',
      icon: Calendar,
      description: 'Schedule view'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo and Brand */}
            <div className="flex items-center space-x-4">
              <Link href="/dashboard" className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-xl text-gray-900">GTD Pro</span>
              </Link>
              
              {/* Pro Badge */}
              {isPro && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gradient-to-r from-primary-100 to-primary-200 text-primary-800 border border-primary-300">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  Pro
                </span>
              )}
            </div>

            {/* User Menu */}
            <div className="flex items-center space-x-4">
              {/* Upgrade Button (if not Pro) */}
              {!isPro && process.env.STRIPE_CHECKOUT_LINK && (
                <Link 
                  href={process.env.STRIPE_CHECKOUT_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  <CreditCard className="w-4 h-4 mr-2" />
                  Upgrade to Pro
                </Link>
              )}

              {/* User Info */}
              <div className="flex items-center space-x-3">
                <div className="flex flex-col text-right">
                  <span className="text-sm font-medium text-gray-900">{userName}</span>
                  <span className="text-xs text-gray-500">{userEmail}</span>
                </div>
                <div className="w-8 h-8 bg-gradient-to-br from-gray-400 to-gray-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">
                    {userName.charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Sign Out */}
              <form action={handleSignOut}>
                <button
                  type="submit"
                  className="inline-flex items-center p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                  title="Sign Out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex h-[calc(100vh-4rem)]">
        {/* Sidebar Navigation */}
        <aside className="w-64 bg-white shadow-sm border-r border-gray-200 flex flex-col">
          <div className="flex-1 flex flex-col pt-6 pb-4 overflow-y-auto">
            <nav className="flex-1 px-3 space-y-1">
              {navigationItems.map((item) => {
                const Icon = item.icon
                const isDisabled = item.isPro && !isPro
                
                return (
                  <div key={item.name} className="relative">
                    <Link
                      href={isDisabled ? '#' : item.href}
                      className={`group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                        isDisabled
                          ? 'text-gray-400 cursor-not-allowed'
                          : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
                      }`}
                      onClick={isDisabled ? (e) => e.preventDefault() : undefined}
                    >
                      <Icon className={`mr-3 flex-shrink-0 h-5 w-5 ${
                        isDisabled ? 'text-gray-300' : 'text-gray-500 group-hover:text-gray-700'
                      }`} />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span>{item.name}</span>
                          {item.isPro && (
                            <span className={`text-xs px-1.5 py-0.5 rounded ${
                              isPro 
                                ? 'bg-primary-100 text-primary-700'
                                : 'bg-gray-100 text-gray-500'
                            }`}>
                              PRO
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">{item.description}</p>
                      </div>
                    </Link>
                    
                    {/* Pro Upgrade Tooltip */}
                    {isDisabled && (
                      <div className="absolute left-full top-0 ml-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                        Upgrade to Pro to access this feature
                        <div className="absolute right-full top-1/2 transform -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
                      </div>
                    )}
                  </div>
                )
              })}
            </nav>

            {/* Upgrade CTA in Sidebar (if not Pro) */}
            {!isPro && process.env.STRIPE_CHECKOUT_LINK && (
              <div className="px-3 mt-6">
                <div className="bg-gradient-to-br from-primary-50 to-primary-100 border border-primary-200 rounded-lg p-4">
                  <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg mb-3">
                    <TrendingUp className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-sm font-semibold text-primary-900 mb-1">
                    Unlock Pro Features
                  </h3>
                  <p className="text-xs text-primary-700 mb-3">
                    Advanced metrics, reports, and analytics
                  </p>
                  <Link
                    href={process.env.STRIPE_CHECKOUT_LINK}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full text-center px-3 py-2 bg-gradient-to-r from-primary-500 to-primary-600 text-white text-xs font-medium rounded-lg hover:from-primary-600 hover:to-primary-700 transition-all duration-200 shadow-sm hover:shadow-md"
                  >
                    Upgrade for $9/month
                  </Link>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-hidden">
          <div className="h-full overflow-y-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}