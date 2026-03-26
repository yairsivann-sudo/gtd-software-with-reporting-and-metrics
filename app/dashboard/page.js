import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import TaskManager from '../../components/TaskManager'
import { BarChart3, Target, Calendar, CheckCircle, Clock, TrendingUp, Zap, Star } from 'lucide-react'
import Link from 'next/link'

export const metadata = {
  title: 'Dashboard - GTD Pro',
  description: 'Your GTD dashboard with tasks, projects, and productivity insights'
}

const STRIPE_CHECKOUT_LINK = process.env.STRIPE_CHECKOUT_LINK

export default async function DashboardPage() {
  const supabase = createServerComponentClient({ cookies })
  
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session) {
    redirect('/auth/signin')
  }

  // Fetch user profile and subscription status
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', session.user.id)
    .single()

  // Fetch tasks for overview stats
  const { data: tasks } = await supabase
    .from('tasks')
    .select('*')
    .eq('user_id', session.user.id)
    .order('created_at', { ascending: false })

  // Fetch projects
  const { data: projects } = await supabase
    .from('projects')
    .select('*')
    .eq('user_id', session.user.id)
    .order('created_at', { ascending: false })

  // Calculate statistics
  const totalTasks = tasks?.length || 0
  const completedTasks = tasks?.filter(task => task.status === 'completed').length || 0
  const inProgressTasks = tasks?.filter(task => task.status === 'in_progress').length || 0
  const todoTasks = tasks?.filter(task => task.status === 'todo').length || 0
  const totalProjects = projects?.length || 0
  const activeProjects = projects?.filter(project => project.status === 'active').length || 0
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  // GTD-specific stats
  const inboxTasks = tasks?.filter(task => task.context === 'inbox').length || 0
  const nextActionTasks = tasks?.filter(task => task.context === 'next_actions').length || 0
  const waitingForTasks = tasks?.filter(task => task.context === 'waiting_for').length || 0
  const somedayMaybeTasks = tasks?.filter(task => task.context === 'someday_maybe').length || 0

  const isPro = profile?.subscription_status === 'active'

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Welcome back, {session.user.email?.split('@')[0] || 'there'}
                </h1>
                <p className="text-gray-600 mt-1">
                  Your GTD system is {isPro ? 'running at full power' : 'ready to get started'}
                </p>
              </div>
              <div className="flex items-center space-x-4">
                {!isPro && (
                  <a
                    href={STRIPE_CHECKOUT_LINK}
                    className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    <Star className="w-4 h-4 mr-2" />
                    Upgrade to Pro
                  </a>
                )}
                <Link
                  href="/metrics"
                  className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <BarChart3 className="w-4 h-4 mr-2" />
                  View Metrics
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-primary-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Tasks</p>
                <p className="text-2xl font-semibold text-gray-900">{totalTasks}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-success-100 rounded-lg">
                <Target className="w-6 h-6 text-success-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Completion Rate</p>
                <p className="text-2xl font-semibold text-gray-900">{completionRate}%</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-warning-100 rounded-lg">
                <Clock className="w-6 h-6 text-warning-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">In Progress</p>
                <p className="text-2xl font-semibold text-gray-900">{inProgressTasks}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Calendar className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Active Projects</p>
                <p className="text-2xl font-semibold text-gray-900">{activeProjects}</p>
              </div>
            </div>
          </div>
        </div>

        {/* GTD Context Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <Zap className="w-5 h-5 mr-2 text-primary-600" />
                GTD Contexts
              </h3>
              <p className="text-gray-600 text-sm mt-1">Tasks organized by GTD methodology</p>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-red-500 rounded-full mr-3"></div>
                    <span className="text-gray-700">Inbox (Unprocessed)</span>
                  </div>
                  <span className="text-gray-900 font-medium">{inboxTasks}</span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                    <span className="text-gray-700">Next Actions</span>
                  </div>
                  <span className="text-gray-900 font-medium">{nextActionTasks}</span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full mr-3"></div>
                    <span className="text-gray-700">Waiting For</span>
                  </div>
                  <span className="text-gray-900 font-medium">{waitingForTasks}</span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                    <span className="text-gray-700">Someday/Maybe</span>
                  </div>
                  <span className="text-gray-900 font-medium">{somedayMaybeTasks}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-primary-600" />
                Quick Actions
              </h3>
              <p className="text-gray-600 text-sm mt-1">Common GTD workflows</p>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4">
                <button className="p-4 text-left bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors border border-primary-200">
                  <div className="text-primary-600 font-medium">Weekly Review</div>
                  <div className="text-primary-500 text-sm mt-1">Process & organize</div>
                </button>
                <button className="p-4 text-left bg-success-50 rounded-lg hover:bg-success-100 transition-colors border border-success-200">
                  <div className="text-success-600 font-medium">Capture Ideas</div>
                  <div className="text-success-500 text-sm mt-1">Quick inbox entry</div>
                </button>
                <button className="p-4 text-left bg-warning-50 rounded-lg hover:bg-warning-100 transition-colors border border-warning-200">
                  <div className="text-warning-600 font-medium">Context View</div>
                  <div className="text-warning-500 text-sm mt-1">Filter by location</div>
                </button>
                <button className="p-4 text-left bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors border border-purple-200">
                  <div className="text-purple-600 font-medium">Project Review</div>
                  <div className="text-purple-500 text-sm mt-1">Check progress</div>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Freemium Upgrade Banner */}
        {!isPro && (
          <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-lg shadow-sm mb-8">
            <div className="p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">Unlock Advanced GTD Features</h3>
                  <p className="text-primary-100 mt-1">
                    Get unlimited projects, advanced metrics, custom contexts, and automated weekly review reports
                  </p>
                  <div className="flex items-center mt-3 space-x-6 text-sm">
                    <div className="flex items-center">
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Unlimited Projects
                    </div>
                    <div className="flex items-center">
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Advanced Analytics
                    </div>
                    <div className="flex items-center">
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Custom Contexts
                    </div>
                    <div className="flex items-center">
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Weekly Reports
                    </div>
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">$9</div>
                  <div className="text-primary-200 text-sm">per month</div>
                  <a
                    href={STRIPE_CHECKOUT_LINK}
                    className="inline-block mt-3 bg-white text-primary-600 px-6 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                  >
                    Upgrade Now
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Task Manager Component */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <TaskManager initialTasks={tasks || []} initialProjects={projects || []} isPro={isPro} />
        </div>
      </div>
    </div>
  )
}

export const dynamic = 'force-dynamic'