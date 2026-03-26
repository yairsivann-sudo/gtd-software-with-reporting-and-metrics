'use client'

import { useState, useEffect } from 'react'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { Plus, Edit2, Trash2, CheckCircle, Circle, Clock, AlertCircle, Star, Calendar, Tag, Filter, Search, RotateCcw, Target, Inbox, FolderOpen, Archive, Zap, Crown } from 'lucide-react'
import { format, isToday, isTomorrow, isPast, parseISO, addDays } from 'date-fns'
import { clsx } from 'clsx'
import { gtdSystem } from '../lib/gtd'

const STRIPE_CHECKOUT_LINK = process.env.STRIPE_CHECKOUT_LINK

export default function TaskManager({ user, isPro = false, tasks: initialTasks = [], projects: initialProjects = [] }) {
  const [tasks, setTasks] = useState(initialTasks)
  const [projects, setProjects] = useState(initialProjects)
  const [newTask, setNewTask] = useState('')
  const [editingTask, setEditingTask] = useState(null)
  const [selectedProject, setSelectedProject] = useState('')
  const [selectedContext, setSelectedContext] = useState('')
  const [priority, setPriority] = useState('medium')
  const [dueDate, setDueDate] = useState('')
  const [currentView, setCurrentView] = useState('inbox')
  const [searchQuery, setSearchQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [selectedFilter, setSelectedFilter] = useState('all')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showNewTask, setShowNewTask] = useState(false)
  
  const supabase = createClientComponentClient()
  
  // GTD Views
  const views = [
    { id: 'inbox', name: 'Inbox', icon: Inbox, description: 'All new tasks' },
    { id: 'next_actions', name: 'Next Actions', icon: Zap, description: 'Ready to do' },
    { id: 'waiting', name: 'Waiting For', icon: Clock, description: 'Blocked tasks' },
    { id: 'projects', name: 'Projects', icon: FolderOpen, description: 'Multi-step outcomes' },
    { id: 'someday', name: 'Someday/Maybe', icon: Archive, description: 'Future considerations' },
    { id: 'today', name: 'Today', icon: Calendar, description: 'Due today', isPro: true },
    { id: 'completed', name: 'Completed', icon: CheckCircle, description: 'Done tasks' }
  ]
  
  const priorities = [
    { value: 'low', label: 'Low', color: 'text-secondary-500', bg: 'bg-secondary-100' },
    { value: 'medium', label: 'Medium', color: 'text-warning-500', bg: 'bg-warning-100' },
    { value: 'high', label: 'High', color: 'text-error-500', bg: 'bg-error-100' },
    { value: 'urgent', label: 'Urgent', color: 'text-error-700', bg: 'bg-error-200' }
  ]
  
  const contexts = [
    '@home', '@office', '@computer', '@phone', '@errands', '@waiting', '@review'
  ]
  
  useEffect(() => {
    if (user) {
      fetchTasks()
      fetchProjects()
    }
  }, [user])
  
  const fetchTasks = async () => {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        
      if (error) throw error
      setTasks(data || [])
    } catch (error) {
      console.error('Error fetching tasks:', error)
      setError('Failed to load tasks')
    }
  }
  
  const fetchProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        
      if (error) throw error
      setProjects(data || [])
    } catch (error) {
      console.error('Error fetching projects:', error)
    }
  }
  
  const addTask = async (e) => {
    e.preventDefault()
    if (!newTask.trim()) return
    
    setLoading(true)
    setError('')
    
    try {
      const taskData = {
        title: newTask.trim(),
        description: '',
        status: 'inbox',
        priority,
        context: selectedContext,
        project_id: selectedProject || null,
        due_date: dueDate || null,
        user_id: user.id,
        created_at: new Date().toISOString()
      }
      
      const { data, error } = await supabase
        .from('tasks')
        .insert([taskData])
        .select()
        
      if (error) throw error
      
      setTasks([...tasks, data[0]])
      setNewTask('')
      setSelectedProject('')
      setSelectedContext('')
      setPriority('medium')
      setDueDate('')
      setShowNewTask(false)
      
    } catch (error) {
      console.error('Error adding task:', error)
      setError('Failed to add task')
    } finally {
      setLoading(false)
    }
  }
  
  const updateTask = async (taskId, updates) => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('tasks')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', taskId)
        .select()
        
      if (error) throw error
      
      setTasks(tasks.map(task => 
        task.id === taskId ? { ...task, ...data[0] } : task
      ))
      
    } catch (error) {
      console.error('Error updating task:', error)
      setError('Failed to update task')
    } finally {
      setLoading(false)
    }
  }
  
  const deleteTask = async (taskId) => {
    if (!confirm('Are you sure you want to delete this task?')) return
    
    setLoading(true)
    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId)
        
      if (error) throw error
      
      setTasks(tasks.filter(task => task.id !== taskId))
      
    } catch (error) {
      console.error('Error deleting task:', error)
      setError('Failed to delete task')
    } finally {
      setLoading(false)
    }
  }
  
  const toggleTaskComplete = async (task) => {
    const newStatus = task.status === 'completed' ? 'next_actions' : 'completed'
    const completedAt = newStatus === 'completed' ? new Date().toISOString() : null
    
    await updateTask(task.id, { 
      status: newStatus, 
      completed_at: completedAt
    })
  }
  
  const getFilteredTasks = () => {
    let filtered = tasks
    
    // Filter by view
    switch (currentView) {
      case 'inbox':
        filtered = filtered.filter(task => task.status === 'inbox')
        break
      case 'next_actions':
        filtered = filtered.filter(task => task.status === 'next_actions')
        break
      case 'waiting':
        filtered = filtered.filter(task => task.status === 'waiting')
        break
      case 'projects':
        filtered = filtered.filter(task => task.project_id)
        break
      case 'someday':
        filtered = filtered.filter(task => task.status === 'someday')
        break
      case 'today':
        filtered = filtered.filter(task => 
          task.due_date && isToday(parseISO(task.due_date)) && task.status !== 'completed'
        )
        break
      case 'completed':
        filtered = filtered.filter(task => task.status === 'completed')
        break
      default:
        break
    }
    
    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(task => 
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }
    
    // Filter by additional filters
    if (selectedFilter !== 'all') {
      switch (selectedFilter) {
        case 'overdue':
          filtered = filtered.filter(task => 
            task.due_date && isPast(parseISO(task.due_date)) && task.status !== 'completed'
          )
          break
        case 'high_priority':
          filtered = filtered.filter(task => 
            task.priority === 'high' || task.priority === 'urgent'
          )
          break
        case 'no_context':
          filtered = filtered.filter(task => !task.context)
          break
        case 'no_project':
          filtered = filtered.filter(task => !task.project_id)
          break
        default:
          break
      }
    }
    
    return filtered.sort((a, b) => {
      // Sort by priority first
      const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 }
      const aPriority = priorityOrder[a.priority] || 2
      const bPriority = priorityOrder[b.priority] || 2
      
      if (aPriority !== bPriority) {
        return bPriority - aPriority
      }
      
      // Then by due date
      if (a.due_date && b.due_date) {
        return new Date(a.due_date) - new Date(b.due_date)
      }
      if (a.due_date && !b.due_date) return -1
      if (!a.due_date && b.due_date) return 1
      
      // Finally by creation date
      return new Date(b.created_at) - new Date(a.created_at)
    })
  }
  
  const getPriorityStyle = (priority) => {
    const config = priorities.find(p => p.value === priority)
    return config || priorities[1] // default to medium
  }
  
  const formatDueDate = (dueDate) => {
    if (!dueDate) return ''
    const date = parseISO(dueDate)
    
    if (isToday(date)) return 'Today'
    if (isTomorrow(date)) return 'Tomorrow'
    if (isPast(date)) return `${format(date, 'MMM d')} (overdue)`
    return format(date, 'MMM d')
  }
  
  const getDueDateStyle = (dueDate) => {
    if (!dueDate) return 'text-secondary-500'
    const date = parseISO(dueDate)
    
    if (isPast(date)) return 'text-error-600'
    if (isToday(date)) return 'text-warning-600'
    if (isTomorrow(date)) return 'text-primary-600'
    return 'text-secondary-600'
  }
  
  const filteredTasks = getFilteredTasks()
  const currentViewData = views.find(v => v.id === currentView)
  
  // Pro feature check
  const isProFeature = currentViewData?.isPro && !isPro
  
  if (isProFeature) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl p-8 text-white text-center">
          <Crown className="w-12 h-12 mx-auto mb-4 text-warning-300" />
          <h2 className="text-2xl font-bold mb-2">Pro Feature</h2>
          <p className="text-primary-100 mb-6">
            Upgrade to GTD Pro to access advanced views like Today, custom contexts, and detailed analytics.
          </p>
          {STRIPE_CHECKOUT_LINK && (
            <a
              href={STRIPE_CHECKOUT_LINK}
              className="inline-flex items-center gap-2 bg-white text-primary-600 px-6 py-3 rounded-lg font-semibold hover:bg-primary-50 transition-colors"
            >
              <Star className="w-5 h-5" />
              Upgrade to Pro - $9/month
            </a>
          )}
        </div>
      </div>
    )
  }
  
  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-secondary-900">
              {currentViewData?.name || 'Tasks'}
            </h1>
            <p className="text-secondary-600 mt-1">
              {currentViewData?.description}
            </p>
          </div>
          
          <button
            onClick={() => setShowNewTask(!showNewTask)}
            className="inline-flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Add Task
          </button>
        </div>
        
        {/* Views Navigation */}
        <div className="flex flex-wrap gap-2 mb-4">
          {views.map((view) => {
            const isActive = currentView === view.id
            const disabled = view.isPro && !isPro
            
            return (
              <button
                key={view.id}
                onClick={() => !disabled && setCurrentView(view.id)}
                disabled={disabled}
                className={clsx(
                  'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary-600 text-white'
                    : disabled
                    ? 'bg-secondary-100 text-secondary-400 cursor-not-allowed'
                    : 'bg-secondary-100 text-secondary-700 hover:bg-secondary-200'
                )}
              >
                <view.icon className="w-4 h-4" />
                {view.name}
                {view.isPro && !isPro && (
                  <Crown className="w-3 h-3 text-warning-500" />
                )}
              </button>
            )
          })}
        </div>
        
        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-secondary-400" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 border border-secondary-300 rounded-lg hover:bg-secondary-50"
            >
              <Filter className="w-4 h-4" />
              Filters
            </button>
          </div>
        </div>
        
        {/* Filters Panel */}
        {showFilters && (
          <div className="mt-4 p-4 bg-secondary-50 rounded-lg">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', name: 'All Tasks' },
                { id: 'overdue', name: 'Overdue' },
                { id: 'high_priority', name: 'High Priority' },
                { id: 'no_context', name: 'No Context' },
                { id: 'no_project', name: 'No Project' }
              ].map((filter) => (
                <button
                  key={filter.id}
                  onClick={() => setSelectedFilter(filter.id)}
                  className={clsx(
                    'px-3 py-1 rounded-full text-sm',
                    selectedFilter === filter.id
                      ? 'bg-primary-600 text-white'
                      : 'bg-white text-secondary-700 hover:bg-secondary-100'
                  )}
                >
                  {filter.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      
      {/* New Task Form */}
      {showNewTask && (
        <div className="mb-6 p-4 bg-white rounded-lg border border-secondary-200 shadow-sm">
          <form onSubmit={addTask} className="space-y-4">
            <div>
              <input
                type="text"
                placeholder="What needs to be done?"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                className="w-full px-4 py-3 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-lg"
                autoFocus
              />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">
                  Project
                </label>
                <select
                  value={selectedProject}
                  onChange={(e) => setSelectedProject(e.target.value)}
                  className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="">No project</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">
                  Context
                </label>
                <select
                  value={selectedContext}
                  onChange={(e) => setSelectedContext(e.target.value)}
                  className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="">No context</option>
                  {contexts.map((context) => (
                    <option key={context} value={context}>
                      {context}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  {priorities.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">
                  Due Date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewTask(false)}
                className="px-4 py-2 text-secondary-600 hover:text-secondary-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || !newTask.trim()}
                className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Adding...' : 'Add Task'}
              </button>
            </div>
          </form>
        </div>
      )}
      
      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-error-50 border border-error-200 rounded-lg">
          <div className="flex items-center gap-2 text-error-800">
            <AlertCircle className="w-5 h-5" />
            {error}
          </div>
        </div>
      )}
      
      {/* Tasks List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 bg-secondary-100 rounded-full flex items-center justify-center">
              <currentViewData.icon className="w-8 h-8 text-secondary-400" />
            </div>
            <h3 className="text-lg font-medium text-secondary-900 mb-2">
              No tasks found
            </h3>
            <p className="text-secondary-600 mb-4">
              {currentView === 'inbox'
                ? "Great! Your inbox is empty. Add a task to get started."
                : searchQuery
                ? "No tasks match your search criteria."
                : `No tasks in ${currentViewData?.name.toLowerCase()}.`}
            </p>
            {currentView === 'inbox' && (
              <button
                onClick={() => setShowNewTask(true)}
                className="inline-flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
              >
                <Plus className="w-4 h-4" />
                Add Your First Task
              </button>
            )}
          </div>
        ) : (
          filteredTasks.map((task) => {
            const priorityStyle = getPriorityStyle(task.priority)
            const project = projects.find(p => p.id === task.project_id)
            const isCompleted = task.status === 'completed'
            const isOverdue = task.due_date && isPast(parseISO(task.due_date)) && !isCompleted
            
            return (
              <div
                key={task.id}
                className={clsx(
                  'p-4 bg-white rounded-lg border border-secondary-200 hover:shadow-md transition-shadow',
                  isCompleted && 'opacity-75',
                  isOverdue && 'border-l-4 border-l-error-500'
                )}
              >
                <div className="flex items-start gap-3">
                  {/* Complete Button */}
                  <button
                    onClick={() => toggleTaskComplete(task)}
                    className={clsx(
                      'flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors mt-0.5',
                      isCompleted
                        ? 'bg-success-500 border-success-500 text-white'
                        : 'border-secondary-300 hover:border-success-500'
                    )}
                  >
                    {isCompleted && <CheckCircle className="w-4 h-4" />}
                  </button>
                  
                  {/* Task Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <h3 className={clsx(
                          'font-medium text-secondary-900',
                          isCompleted && 'line-through text-secondary-500'
                        )}>
                          {task.title}
                        </h3>
                        
                        {task.description && (
                          <p className="text-secondary-600 text-sm mt-1">
                            {task.description}
                          </p>
                        )}
                        
                        {/* Task Meta */}
                        <div className="flex flex-wrap items-center gap-3 mt-2">
                          {/* Priority */}
                          <span className={clsx(
                            'inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium',
                            priorityStyle.bg,
                            priorityStyle.color
                          )}>
                            <Circle className="w-3 h-3 fill-current" />
                            {priorityStyle.label}
                          </span>
                          
                          {/* Context */}
                          {task.context && (
                            <span className="inline-flex items-center gap-1 text-xs text-secondary-600">
                              <Tag className="w-3 h-3" />
                              {task.context}
                            </span>
                          )}
                          
                          {/* Project */}
                          {project && (
                            <span className="inline-flex items-center gap-1 text-xs text-secondary-600">
                              <FolderOpen className="w-3 h-3" />
                              {project.name}
                            </span>
                          )}
                          
                          {/* Due Date */}
                          {task.due_date && (
                            <span className={clsx(
                              'inline-flex items-center gap-1 text-xs',
                              getDueDateStyle(task.due_date)
                            )}>
                              <Calendar className="w-3 h-3" />
                              {formatDueDate(task.due_date)}
                            </span>
                          )}
                          
                          {/* Status */}
                          {task.status !== 'inbox' && task.status !== 'completed' && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-secondary-100 text-secondary-600">
                              {task.status === 'next_actions' && <Zap className="w-3 h-3" />}
                              {task.status === 'waiting' && <Clock className="w-3 h-3" />}
                              {task.status === 'someday' && <Archive className="w-3 h-3" />}
                              {task.status.replace('_', ' ')}
                            </span>
                          )}
                        </div>
                      </div>
                      
                      {/* Actions */}
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setEditingTask(task)}
                          className="p-2 text-secondary-400 hover:text-secondary-600 hover:bg-secondary-50 rounded-lg"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteTask(task.id)}
                          className="p-2 text-secondary-400 hover:text-error-600 hover:bg-error-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
      
      {/* Task Count */}
      {filteredTasks.length > 0 && (
        <div className="mt-6 text-center text-sm text-secondary-500">
          {filteredTasks.length} {filteredTasks.length === 1 ? 'task' : 'tasks'}
        </div>
      )}
    </div>
  )
}