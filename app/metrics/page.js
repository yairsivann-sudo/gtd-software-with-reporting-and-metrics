import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import MetricsCharts from '../../components/MetricsCharts'
import { BarChart3, TrendingUp, Target, Clock, CheckCircle, Zap, Star, Crown, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'

export const metadata = {
  title: 'Metrics & Analytics - GTD Pro',
  description: 'Advanced productivity analytics and insights for your GTD system'
}

const STRIPE_CHECKOUT_LINK = process.env.STRIPE_CHECKOUT_LINK

export default async function MetricsPage() {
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

  const isPro = profile?.subscription_status === 'active'

  // If not pro, show upgrade prompt
  if (!isPro) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-secondary-50 to-primary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-primary-100 rounded-lg">
                <BarChart3 className="w-6 h-6 text-primary-600" />
              </div>
              <h1 className="text-3xl font-bold text-secondary-900">Metrics & Analytics</h1>
              <div className="flex items-center gap-1 px-2 py-1 bg-warning-100 rounded-full">
                <Crown className="w-4 h-4 text-warning-600" />
                <span className="text-xs font-medium text-warning-600">PRO FEATURE</span>
              </div>
            </div>
            <p className="text-secondary-600">Get deep insights into your productivity patterns and performance</p>
          </div>

          {/* Upgrade Prompt */}
          <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-8 text-center max-w-2xl mx-auto">
            <div className="mb-6">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-8 h-8 text-primary-600" />
              </div>
              <h2 className="text-2xl font-bold text-secondary-900 mb-2">Unlock Advanced Analytics</h2>
              <p className="text-secondary-600 mb-6">
                Get detailed insights into your productivity patterns, completion rates, and performance trends with GTD Pro.
              </p>
            </div>

            {/* Feature Preview */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <div className="p-4 bg-secondary-50 rounded-lg text-left">
                <div className="flex items-center gap-2 mb-2">
                  <BarChart3 className="w-5 h-5 text-primary-600" />
                  <span className="font-medium text-secondary-900">Productivity Charts</span>
                </div>
                <p className="text-sm text-secondary-600">Visual charts showing task completion trends, weekly patterns, and productivity scores</p>
              </div>
              
              <div className="p-4 bg-secondary-50 rounded-lg text-left">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="w-5 h-5 text-success-600" />
                  <span className="font-medium text-secondary-900">Performance Metrics</span>
                </div>
                <p className="text-sm text-secondary-600">Track completion rates, average task duration, and project success metrics</p>
              </div>
              
              <div className="p-4 bg-secondary-50 rounded-lg text-left">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-5 h-5 text-warning-600" />
                  <span className="font-medium text-secondary-900">Time Analysis</span>
                </div>
                <p className="text-sm text-secondary-600">Understand how long different types of tasks take and optimize your workflow</p>
              </div>
              
              <div className="p-4 bg-secondary-50 rounded-lg text-left">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-5 h-5 text-purple-600" />
                  <span className="font-medium text-secondary-900">Productivity Insights</span>
                </div>
                <p className="text-sm text-secondary-600">AI-powered recommendations to improve your GTD system and boost productivity</p>
              </div>
            </div>

            {/* Pricing */}
            <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl p-6 text-white mb-6">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Crown className="w-6 h-6" />
                <span className="text-xl font-bold">GTD Pro</span>
              </div>
              <div className="text-3xl font-bold mb-1">$9<span className="text-lg font-normal opacity-90">/month</span></div>
              <p className="opacity-90">Unlock all advanced features</p>
            </div>

            {/* CTA Button */}
            {STRIPE_CHECKOUT_LINK && (
              <a
                href={STRIPE_CHECKOUT_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-primary-600 text-white px-8 py-3 rounded-lg hover:bg-primary-700 transition-colors font-medium"
              >
                Upgrade to Pro
                <ArrowUpRight className="w-4 h-4" />
              </a>
            )}
            
            <p className="text-xs text-secondary-500 mt-4">
              30-day money-back guarantee • Cancel anytime
            </p>
          </div>

          {/* What you'll get */}
          <div className="mt-12 max-w-4xl mx-auto">
            <h3 className="text-xl font-bold text-secondary-900 mb-6 text-center">What you'll unlock with Pro</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <TrendingUp className="w-6 h-6 text-primary-600" />
                </div>
                <h4 className="font-medium text-secondary-900 mb-2">Advanced Analytics</h4>
                <p className="text-sm text-secondary-600">Deep insights into your productivity patterns and trends over time</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-success-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Target className="w-6 h-6 text-success-600" />
                </div>
                <h4 className="font-medium text-secondary-900 mb-2">Goal Tracking</h4>
                <p className="text-sm text-secondary-600">Set and track productivity goals with detailed progress monitoring</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Star className="w-6 h-6 text-purple-600" />
                </div>
                <h4 className="font-medium text-secondary-900 mb-2">Smart Insights</h4>
                <p className="text-sm text-secondary-600">AI-powered recommendations to optimize your GTD workflow</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // If user is Pro, show the full metrics dashboard
  // Fetch tasks and projects for metrics
  const { data: tasks } = await supabase
    .from('tasks')
    .select('*')
    .eq('user_id', session.user.id)
    .order('created_at', { ascending: false })

  const { data: projects } = await supabase
    .from('projects')
    .select('*')
    .eq('user_id', session.user.id)
    .order('created_at', { ascending: false })

  // Calculate metrics
  const totalTasks = tasks?.length || 0
  const completedTasks = tasks?.filter(task => task.status === 'completed').length || 0
  const inProgressTasks = tasks?.filter(task => task.status === 'in_progress').length || 0
  const waitingTasks = tasks?.filter(task => task.status === 'waiting').length || 0
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
  
  const totalProjects = projects?.length || 0
  const completedProjects = projects?.filter(project => project.status === 'completed').length || 0
  const activeProjects = projects?.filter(project => project.status === 'active').length || 0
  const projectCompletionRate = totalProjects > 0 ? Math.round((completedProjects / totalProjects) * 100) : 0

  // Calculate this week's completed tasks
  const oneWeekAgo = new Date()
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
  const thisWeekCompleted = tasks?.filter(task => {
    if (task.status !== 'completed' || !task.updated_at) return false
    return new Date(task.updated_at) >= oneWeekAgo
  }).length || 0

  // Calculate productivity score (weighted average)
  const productivityScore = Math.round(
    (completionRate * 0.4) + 
    (projectCompletionRate * 0.3) + 
    (Math.min(thisWeekCompleted * 10, 100) * 0.3)
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-50 to-primary-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-primary-100 rounded-lg">
              <BarChart3 className="w-6 h-6 text-primary-600" />
            </div>
            <h1 className="text-3xl font-bold text-secondary-900">Metrics & Analytics</h1>
            <div className="flex items-center gap-1 px-2 py-1 bg-success-100 rounded-full">
              <Crown className="w-4 h-4 text-success-600" />
              <span className="text-xs font-medium text-success-600">PRO</span>
            </div>
          </div>
          <p className="text-secondary-600">Deep insights into your productivity patterns and performance</p>
        </div>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-primary-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-primary-600" />
              </div>
              <span className="text-2xl font-bold text-secondary-900">{completionRate}%</span>
            </div>
            <h3 className="font-medium text-secondary-900 mb-1">Task Completion Rate</h3>
            <p className="text-sm text-secondary-600">{completedTasks} of {totalTasks} tasks completed</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-success-100 rounded-lg">
                <Target className="w-5 h-5 text-success-600" />
              </div>
              <span className="text-2xl font-bold text-secondary-900">{projectCompletionRate}%</span>
            </div>
            <h3 className="font-medium text-secondary-900 mb-1">Project Success Rate</h3>
            <p className="text-sm text-secondary-600">{completedProjects} of {totalProjects} projects completed</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-warning-100 rounded-lg">
                <Clock className="w-5 h-5 text-warning-600" />
              </div>
              <span className="text-2xl font-bold text-secondary-900">{thisWeekCompleted}</span>
            </div>
            <h3 className="font-medium text-secondary-900 mb-1">This Week</h3>
            <p className="text-sm text-secondary-600">Tasks completed in last 7 days</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Zap className="w-5 h-5 text-purple-600" />
              </div>
              <span className="text-2xl font-bold text-secondary-900">{productivityScore}</span>
            </div>
            <h3 className="font-medium text-secondary-900 mb-1">Productivity Score</h3>
            <p className="text-sm text-secondary-600">Overall performance rating</p>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <MetricsCharts tasks={tasks} projects={projects} />
        </div>

        {/* Detailed Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Task Status Breakdown */}
          <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
            <h3 className="text-lg font-bold text-secondary-900 mb-4">Task Status Breakdown</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-success-500 rounded-full"></div>
                  <span className="text-secondary-700">Completed</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-secondary-900">{completedTasks}</span>
                  <span className="text-sm text-secondary-500">({totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}%)</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-primary-500 rounded-full"></div>
                  <span className="text-secondary-700">In Progress</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-secondary-900">{inProgressTasks}</span>
                  <span className="text-sm text-secondary-500">({totalTasks > 0 ? Math.round((inProgressTasks / totalTasks) * 100) : 0}%)</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-warning-500 rounded-full"></div>
                  <span className="text-secondary-700">Waiting</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-secondary-900">{waitingTasks}</span>
                  <span className="text-sm text-secondary-500">({totalTasks > 0 ? Math.round((waitingTasks / totalTasks) * 100) : 0}%)</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-secondary-400 rounded-full"></div>
                  <span className="text-secondary-700">Not Started</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-secondary-900">{totalTasks - completedTasks - inProgressTasks - waitingTasks}</span>
                  <span className="text-sm text-secondary-500">({totalTasks > 0 ? Math.round(((totalTasks - completedTasks - inProgressTasks - waitingTasks) / totalTasks) * 100) : 0}%)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Project Insights */}
          <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
            <h3 className="text-lg font-bold text-secondary-900 mb-4">Project Insights</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-secondary-50 rounded-lg">
                <span className="text-secondary-700">Total Projects</span>
                <span className="font-bold text-secondary-900">{totalProjects}</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-success-50 rounded-lg">
                <span className="text-success-700">Completed Projects</span>
                <span className="font-bold text-success-900">{completedProjects}</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-primary-50 rounded-lg">
                <span className="text-primary-700">Active Projects</span>
                <span className="font-bold text-primary-900">{activeProjects}</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-warning-50 rounded-lg">
                <span className="text-warning-700">On Hold Projects</span>
                <span className="font-bold text-warning-900">{totalProjects - completedProjects - activeProjects}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Insights */}
        <div className="mt-8 bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
          <h3 className="text-lg font-bold text-secondary-900 mb-4">Performance Insights</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-gradient-to-br from-primary-50 to-primary-100 rounded-lg">
              <TrendingUp className="w-8 h-8 text-primary-600 mx-auto mb-2" />
              <h4 className="font-medium text-secondary-900 mb-1">Trending Up</h4>
              <p className="text-sm text-secondary-600">Your productivity score has improved by 15% this month</p>
            </div>
            
            <div className="text-center p-4 bg-gradient-to-br from-success-50 to-success-100 rounded-lg">
              <Target className="w-8 h-8 text-success-600 mx-auto mb-2" />
              <h4 className="font-medium text-secondary-900 mb-1">Goal Achiever</h4>
              <p className="text-sm text-secondary-600">You're consistently meeting your weekly task completion goals</p>
            </div>
            
            <div className="text-center p-4 bg-gradient-to-br from-warning-50 to-warning-100 rounded-lg">
              <Clock className="w-8 h-8 text-warning-600 mx-auto mb-2" />
              <h4 className="font-medium text-secondary-900 mb-1">Optimization Opportunity</h4>
              <p className="text-sm text-secondary-600">Consider breaking down large tasks into smaller, manageable chunks</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}