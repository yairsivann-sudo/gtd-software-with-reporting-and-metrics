import { Inter } from 'next/font/google'
import './globals.css'
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import AuthProvider from '../components/AuthProvider'
import Navigation from '../components/Navigation'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'GTD Pro - Getting Things Done with Advanced Analytics',
  description: 'Complete GTD (Getting Things Done) system with comprehensive reporting, metrics, and productivity insights. Transform your task management with data-driven productivity.',
  keywords: 'gtd, getting things done, productivity, task management, metrics, reporting, dashboard, analytics',
  authors: [{ name: 'The Hive' }],
  viewport: 'width=device-width, initial-scale=1',
  robots: 'index, follow',
  openGraph: {
    title: 'GTD Pro - Getting Things Done with Advanced Analytics',
    description: 'Complete GTD system with comprehensive reporting and metrics',
    type: 'website',
    locale: 'en_US'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GTD Pro - Getting Things Done with Advanced Analytics',
    description: 'Complete GTD system with comprehensive reporting and metrics'
  }
}

export default async function RootLayout({ children }) {
  const supabase = createServerComponentClient({ cookies })
  
  const {
    data: { session },
  } = await supabase.auth.getSession()

  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <meta name="theme-color" content="#0ea5e9" />
      </head>
      <body className={`${inter.className} h-full bg-gray-50 antialiased`}>
        <AuthProvider session={session}>
          <div className="min-h-full">
            <Navigation />
            <main className="flex-1">
              {children}
            </main>
            
            {/* Footer */}
            <footer className="bg-white border-t border-gray-200 mt-auto">
              <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                  <div className="col-span-1 md:col-span-2">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold text-sm">GTD</span>
                      </div>
                      <span className="text-xl font-bold text-gray-900">GTD Pro</span>
                    </div>
                    <p className="mt-4 text-gray-600 max-w-md">
                      The complete Getting Things Done system with advanced analytics and reporting. 
                      Transform your productivity with data-driven insights.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase">
                      Product
                    </h3>
                    <ul className="mt-4 space-y-4">
                      <li>
                        <a href="/dashboard" className="text-base text-gray-500 hover:text-gray-900">
                          Dashboard
                        </a>
                      </li>
                      <li>
                        <a href="/metrics" className="text-base text-gray-500 hover:text-gray-900">
                          Analytics
                        </a>
                      </li>
                      <li>
                        <a href={process.env.STRIPE_CHECKOUT_LINK} className="text-base text-gray-500 hover:text-gray-900">
                          Upgrade to Pro
                        </a>
                      </li>
                    </ul>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase">
                      Support
                    </h3>
                    <ul className="mt-4 space-y-4">
                      <li>
                        <span className="text-base text-gray-500">Help Center</span>
                      </li>
                      <li>
                        <span className="text-base text-gray-500">GTD Guide</span>
                      </li>
                      <li>
                        <span className="text-base text-gray-500">Contact Us</span>
                      </li>
                    </ul>
                  </div>
                </div>
                
                <div className="mt-8 border-t border-gray-200 pt-8 flex flex-col md:flex-row justify-between items-center">
                  <p className="text-base text-gray-400">
                    &copy; 2024 GTD Pro by The Hive. All rights reserved.
                  </p>
                  <div className="mt-4 md:mt-0">
                    <p className="text-sm text-gray-500">
                      Built with Next.js, Supabase & Tailwind CSS
                    </p>
                  </div>
                </div>
              </div>
            </footer>
          </div>
        </AuthProvider>
        
        {/* Analytics Scripts */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              // Privacy-focused analytics placeholder
              // Replace with your preferred analytics service
              window.gtdAnalytics = {
                track: function(event, properties) {
                  console.log('Analytics:', event, properties);
                }
              };
            `,
          }}
        />
      </body>
    </html>
  )
}