'use client'

import { useState, useEffect } from 'react'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts'
import { Calendar, TrendingUp, Target, Clock, CheckCircle, Zap, Star, BarChart3, PieChart as PieChartIcon, Activity, Award, Crown } from 'lucide-react'
import { format, subDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval, parseISO, isToday, isSameDay } from 'date-fns'
import { clsx } from 'clsx'
import Link from 'next/link'

const STRIPE_CHECKOUT_LINK = process.env.STRIPE_CHECKOUT_LINK

// Chart color palette
const COLORS = {
  primary: '#0ea5e9',
  secondary: '#64748b',
  success: '#22c55e',
  warning: '#f59e0b',
  error: '#ef4444',
  purple: '#8b5cf6',
  pink: '#ec4899',
  teal: '#14b8a6',
  orange: '#f97316'
}

const PIE_COLORS = [COLORS.primary, COLORS.success, COLORS.warning, COLORS.error, COLORS.purple, COLORS.pink, COLORS.teal, COLORS.orange]

export default function MetricsCharts({ user, isPro = false, tasks = [], projects = [] }) {
  const [dateRange, setDateRange] = useState('7d')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [chartData, setChartData] = useState({
    daily: [],
    weekly: [],
    monthly: [],
    tasksByStatus: [],
    tasksByPriority: [],
    tasksByContext: [],
    projectProgress: [],
    productivity: [],
    timeTracking: []
  })
  
  const supabase = createClientComponentClient()

  // Date range options
  const dateRangeOptions = [
    { value: '7d', label: 'Last 7 days', days: 7 },
    { value: '30d', label: 'Last 30 days', days: 30 },
    { value: '90d', label: 'Last 90 days', days: 90 },
    { value: '1y', label: 'Last year', days: 365 }
  ]

  useEffect(() => {
    if (isPro) {
      generateChartData()
    }
  }, [tasks, projects, dateRange, isPro])

  const generateChartData = () => {
    try {
      setLoading(true)
      setError('')

      const selectedRange = dateRangeOptions.find(option => option.value === dateRange)
      const startDate = subDays(new Date(), selectedRange.days)
      const endDate = new Date()

      // Filter tasks within date range
      const rangedTasks = tasks.filter(task => {
        const taskDate = parseISO(task.created_at)
        return taskDate >= startDate && taskDate <= endDate
      })

      // Generate daily completion data
      const dailyData = eachDayOfInterval({ start: startDate, end: endDate }).map(date => {
        const dayTasks = rangedTasks.filter(task => {
          const taskDate = parseISO(task.created_at)
          return isSameDay(taskDate, date)
        })
        
        const completedTasks = dayTasks.filter(task => task.status === 'completed')
        const createdTasks = dayTasks.length
        
        return {
          date: format(date, 'MMM dd'),
          fullDate: date,
          created: createdTasks,
          completed: completedTasks.length,
          completionRate: createdTasks > 0 ? Math.round((completedTasks.length / createdTasks) * 100) : 0
        }
      })

      // Generate weekly data
      const weeklyData = []
      let currentWeekStart = startOfWeek(startDate)
      while (currentWeekStart <= endDate) {
        const weekEnd = endOfWeek(currentWeekStart)
        const weekTasks = rangedTasks.filter(task => {
          const taskDate = parseISO(task.created_at)
          return taskDate >= currentWeekStart && taskDate <= weekEnd
        })
        
        const completedTasks = weekTasks.filter(task => task.status === 'completed')
        
        weeklyData.push({
          week: format(currentWeekStart, 'MMM dd'),
          created: weekTasks.length,
          completed: completedTasks.length,
          completionRate: weekTasks.length > 0 ? Math.round((completedTasks.length / weekTasks.length) * 100) : 0
        })
        
        currentWeekStart = new Date(currentWeekStart.getTime() + 7 * 24 * 60 * 60 * 1000)
      }

      // Tasks by status
      const statusCounts = rangedTasks.reduce((acc, task) => {
        acc[task.status] = (acc[task.status] || 0) + 1
        return acc
      }, {})

      const tasksByStatus = Object.entries(statusCounts).map(([status, count]) => ({
        name: status.replace('_', ' ').toUpperCase(),
        value: count,
        percentage: Math.round((count / rangedTasks.length) * 100) || 0
      }))

      // Tasks by priority
      const priorityCounts = rangedTasks.reduce((acc, task) => {
        acc[task.priority || 'medium'] = (acc[task.priority || 'medium'] || 0) + 1
        return acc
      }, {})

      const tasksByPriority = Object.entries(priorityCounts).map(([priority, count]) => ({
        name: priority.toUpperCase(),
        value: count,
        percentage: Math.round((count / rangedTasks.length) * 100) || 0
      }))

      // Tasks by context
      const contextCounts = rangedTasks.reduce((acc, task) => {
        const context = task.context || 'none'
        acc[context] = (acc[context] || 0) + 1
        return acc
      }, {})

      const tasksByContext = Object.entries(contextCounts)
        .slice(0, 8) // Top 8 contexts
        .map(([context, count]) => ({
          name: context === 'none' ? 'No Context' : context,
          value: count,
          percentage: Math.round((count / rangedTasks.length) * 100) || 0
        }))

      // Project progress
      const projectProgress = projects.map(project => {
        const projectTasks = tasks.filter(task => task.project_id === project.id)
        const completedTasks = projectTasks.filter(task => task.status === 'completed')
        
        return {
          name: project.title?.slice(0, 20) + (project.title?.length > 20 ? '...' : ''),
          fullName: project.title,
          total: projectTasks.length,
          completed: completedTasks.length,
          progress: projectTasks.length > 0 ? Math.round((completedTasks.length / projectTasks.length) * 100) : 0
        }
      }).slice(0, 10) // Top 10 projects

      // Productivity trends (completion rate over time)
      const productivityData = dailyData.map(day => ({
        date: day.date,
        productivity: day.completionRate,
        efficiency: day.created > 0 ? Math.round((day.completed / Math.max(day.created, 1)) * 100) : 0,
        volume: day.created
      }))

      // Time tracking simulation (since we don't have actual time tracking data)
      const timeTrackingData = dailyData.map(day => ({
        date: day.date,
        focused: Math.floor(Math.random() * 6) + 2, // 2-8 hours
        productive: Math.floor(Math.random() * 4) + 1, // 1-5 hours
        meetings: Math.floor(Math.random() * 3) + 0.5, // 0.5-3.5 hours
        breaks: Math.floor(Math.random() * 2) + 0.5 // 0.5-2.5 hours
      }))

      setChartData({
        daily: dailyData,
        weekly: weeklyData,
        monthly: [], // Could add monthly aggregation
        tasksByStatus,
        tasksByPriority,
        tasksByContext,
        projectProgress,
        productivity: productivityData,
        timeTracking: timeTrackingData
      })

    } catch (err) {
      console.error('Error generating chart data:', err)
      setError('Failed to generate chart data')
    } finally {
      setLoading(false)
    }
  }

  // Custom tooltip components
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-secondary-200 rounded-lg shadow-lg">
          <p className="font-medium text-secondary-900 mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value}
              {entry.name === 'completionRate' || entry.name === 'productivity' ? '%' : ''}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  const CustomPieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0]
      return (
        <div className="bg-white p-3 border border-secondary-200 rounded-lg shadow-lg">
          <p className="font-medium text-secondary-900">{data.name}</p>
          <p className="text-sm text-secondary-600">Count: {data.value}</p>
          <p className="text-sm text-secondary-600">Percentage: {data.payload.percentage}%</p>
        </div>
      )
    }
    return null
  }

  if (!isPro) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-warning-100 rounded-full mb-4">
          <Crown className="w-8 h-8 text-warning-600" />
        </div>
        <h3 className="text-xl font-semibold text-secondary-900 mb-2">Pro Feature</h3>
        <p className="text-secondary-600 mb-6">Advanced charts and analytics are available with GTD Pro.</p>
        {STRIPE_CHECKOUT_LINK && (
          <Link
            href={STRIPE_CHECKOUT_LINK}
            className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            <Crown className="w-5 h-5" />
            Upgrade to Pro
          </Link>
        )}
      </div>
    )
  }

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div className="h-8 bg-secondary-200 rounded w-48 animate-pulse"></div>
          <div className="h-10 bg-secondary-200 rounded w-32 animate-pulse"></div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-white p-6 rounded-xl border border-secondary-200">
              <div className="h-6 bg-secondary-200 rounded w-32 mb-4 animate-pulse"></div>
              <div className="h-64 bg-secondary-100 rounded animate-pulse"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-error-100 rounded-full mb-4">
          <BarChart3 className="w-8 h-8 text-error-600" />
        </div>
        <h3 className="text-xl font-semibold text-secondary-900 mb-2">Error Loading Charts</h3>
        <p className="text-secondary-600 mb-6">{error}</p>
        <button
          onClick={generateChartData}
          className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header with Date Range Selector */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-secondary-900">Analytics Dashboard</h2>
          <p className="text-secondary-600">Insights into your productivity patterns</p>
        </div>
        
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-secondary-400" />
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="bg-white border border-secondary-200 rounded-lg px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {dateRangeOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl border border-secondary-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-secondary-600">Total Tasks</p>
              <p className="text-2xl font-bold text-secondary-900">{tasks.length}</p>
            </div>
            <div className="p-3 bg-primary-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-primary-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl border border-secondary-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-secondary-600">Completed</p>
              <p className="text-2xl font-bold text-success-600">
                {tasks.filter(t => t.status === 'completed').length}
              </p>
            </div>
            <div className="p-3 bg-success-100 rounded-lg">
              <Target className="w-6 h-6 text-success-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl border border-secondary-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-secondary-600">Completion Rate</p>
              <p className="text-2xl font-bold text-warning-600">
                {tasks.length > 0 ? Math.round((tasks.filter(t => t.status === 'completed').length / tasks.length) * 100) : 0}%
              </p>
            </div>
            <div className="p-3 bg-warning-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-warning-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl border border-secondary-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-secondary-600">Active Projects</p>
              <p className="text-2xl font-bold text-purple-600">{projects.length}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <Star className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Daily Task Completion */}
        <div className="bg-white p-6 rounded-xl border border-secondary-200">
          <div className="flex items-center gap-3 mb-6">
            <Activity className="w-5 h-5 text-primary-600" />
            <h3 className="text-lg font-semibold text-secondary-900">Daily Activity</h3>
          </div>
          
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData.daily}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#64748b" />
              <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Area type="monotone" dataKey="created" stackId="1" stroke={COLORS.primary} fill={COLORS.primary} name="Created" fillOpacity={0.3} />
              <Area type="monotone" dataKey="completed" stackId="2" stroke={COLORS.success} fill={COLORS.success} name="Completed" fillOpacity={0.6} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Completion Rate Trend */}
        <div className="bg-white p-6 rounded-xl border border-secondary-200">
          <div className="flex items-center gap-3 mb-6">
            <TrendingUp className="w-5 h-5 text-success-600" />
            <h3 className="text-lg font-semibold text-secondary-900">Completion Rate Trend</h3>
          </div>
          
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData.productivity}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#64748b" />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} stroke="#64748b" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line type="monotone" dataKey="productivity" stroke={COLORS.success} strokeWidth={3} dot={{ fill: COLORS.success, strokeWidth: 2, r: 4 }} name="Completion %" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Task Status Distribution */}
        <div className="bg-white p-6 rounded-xl border border-secondary-200">
          <div className="flex items-center gap-3 mb-6">
            <PieChartIcon className="w-5 h-5 text-purple-600" />
            <h3 className="text-lg font-semibold text-secondary-900">Task Status Distribution</h3>
          </div>
          
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData.tasksByStatus}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percentage }) => `${name} (${percentage}%)`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.tasksByStatus.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomPieTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Priority Distribution */}
        <div className="bg-white p-6 rounded-xl border border-secondary-200">
          <div className="flex items-center gap-3 mb-6">
            <Zap className="w-5 h-5 text-warning-600" />
            <h3 className="text-lg font-semibold text-secondary-900">Priority Distribution</h3>
          </div>
          
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData.tasksByPriority}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#64748b" />
              <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" fill={COLORS.warning} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Additional Charts */}
      <div className="grid grid-cols-1 gap-8">
        {/* Project Progress */}
        {chartData.projectProgress.length > 0 && (
          <div className="bg-white p-6 rounded-xl border border-secondary-200">
            <div className="flex items-center gap-3 mb-6">
              <Award className="w-5 h-5 text-teal-600" />
              <h3 className="text-lg font-semibold text-secondary-900">Project Progress</h3>
            </div>
            
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={chartData.projectProgress} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} stroke="#64748b" width={120} />
                <Tooltip 
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload
                      return (
                        <div className="bg-white p-3 border border-secondary-200 rounded-lg shadow-lg">
                          <p className="font-medium text-secondary-900 mb-1">{data.fullName}</p>
                          <p className="text-sm text-secondary-600">Progress: {data.progress}%</p>
                          <p className="text-sm text-secondary-600">Completed: {data.completed}/{data.total}</p>
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <Bar dataKey="progress" fill={COLORS.teal} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Context Distribution */}
        {chartData.tasksByContext.length > 0 && (
          <div className="bg-white p-6 rounded-xl border border-secondary-200">
            <div className="flex items-center gap-3 mb-6">
              <Target className="w-5 h-5 text-pink-600" />
              <h3 className="text-lg font-semibold text-secondary-900">Tasks by Context</h3>
            </div>
            
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData.tasksByContext}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#64748b" angle={-45} textAnchor="end" height={80} />
                <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" fill={COLORS.pink} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}