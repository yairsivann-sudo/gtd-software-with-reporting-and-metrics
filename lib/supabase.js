import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables. Please check your .env.local file.'
  )
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  },
  db: {
    schema: 'public'
  },
  global: {
    headers: {
      'X-Client-Info': 'gtd-pro@1.0.0'
    }
  }
})

// Database schema setup functions
export const createTables = async () => {
  try {
    // Enable RLS
    await supabase.rpc('enable_rls')

    // Create profiles table
    const { error: profilesError } = await supabase.rpc('create_profiles_table')
    if (profilesError) console.error('Profiles table error:', profilesError)

    // Create tasks table
    const { error: tasksError } = await supabase.rpc('create_tasks_table')
    if (tasksError) console.error('Tasks table error:', tasksError)

    // Create projects table
    const { error: projectsError } = await supabase.rpc('create_projects_table')
    if (projectsError) console.error('Projects table error:', projectsError)

    // Create contexts table
    const { error: contextsError } = await supabase.rpc('create_contexts_table')
    if (contextsError) console.error('Contexts table error:', contextsError)

    // Create reviews table for weekly reviews
    const { error: reviewsError } = await supabase.rpc('create_reviews_table')
    if (reviewsError) console.error('Reviews table error:', reviewsError)

    console.log('Database tables created successfully')
  } catch (error) {
    console.error('Error creating tables:', error)
  }
}

// Auth helpers
export const signUp = async (email, password, fullName) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName
      }
    }
  })

  if (data.user && !error) {
    // Create profile record
    const { error: profileError } = await supabase
      .from('profiles')
      .insert([
        {
          id: data.user.id,
          email: data.user.email,
          full_name: fullName,
          subscription_status: 'free',
          trial_ends_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 days trial
          created_at: new Date().toISOString()
        }
      ])

    if (profileError) {
      console.error('Profile creation error:', profileError)
    }
  }

  return { data, error }
}

export const signIn = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })

  return { data, error }
}

export const signOut = async () => {
  const { error } = await supabase.auth.signOut()
  return { error }
}

export const resetPassword = async (email) => {
  const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/auth/reset-password`
  })

  return { data, error }
}

// Profile helpers
export const getProfile = async (userId) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  return { data, error }
}

export const updateProfile = async (userId, updates) => {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single()

  return { data, error }
}

// Task helpers
export const getTasks = async (userId, filters = {}) => {
  let query = supabase
    .from('tasks')
    .select(`
      *,
      project:projects(id, name, color),
      context:contexts(id, name, color)
    `)
    .eq('user_id', userId)

  if (filters.status) {
    query = query.eq('status', filters.status)
  }

  if (filters.priority) {
    query = query.eq('priority', filters.priority)
  }

  if (filters.project_id) {
    query = query.eq('project_id', filters.project_id)
  }

  if (filters.context_id) {
    query = query.eq('context_id', filters.context_id)
  }

  if (filters.due_before) {
    query = query.lte('due_date', filters.due_before)
  }

  if (filters.search) {
    query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`)
  }

  query = query.order('created_at', { ascending: false })

  const { data, error } = await query
  return { data, error }
}

export const createTask = async (task) => {
  const { data, error } = await supabase
    .from('tasks')
    .insert([task])
    .select()
    .single()

  return { data, error }
}

export const updateTask = async (taskId, updates) => {
  const { data, error } = await supabase
    .from('tasks')
    .update(updates)
    .eq('id', taskId)
    .select()
    .single()

  return { data, error }
}

export const deleteTask = async (taskId) => {
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', taskId)

  return { error }
}

// Project helpers
export const getProjects = async (userId) => {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  return { data, error }
}

export const createProject = async (project) => {
  const { data, error } = await supabase
    .from('projects')
    .insert([project])
    .select()
    .single()

  return { data, error }
}

export const updateProject = async (projectId, updates) => {
  const { data, error } = await supabase
    .from('projects')
    .update(updates)
    .eq('id', projectId)
    .select()
    .single()

  return { data, error }
}

export const deleteProject = async (projectId) => {
  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', projectId)

  return { error }
}

// Context helpers
export const getContexts = async (userId) => {
  const { data, error } = await supabase
    .from('contexts')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  return { data, error }
}

export const createContext = async (context) => {
  const { data, error } = await supabase
    .from('contexts')
    .insert([context])
    .select()
    .single()

  return { data, error }
}

// Analytics helpers
export const getTaskMetrics = async (userId, startDate, endDate) => {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('user_id', userId)
    .gte('created_at', startDate)
    .lte('created_at', endDate)

  return { data, error }
}

export const getCompletionMetrics = async (userId, days = 30) => {
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)

  const { data, error } = await supabase
    .from('tasks')
    .select('completed_at, status')
    .eq('user_id', userId)
    .gte('completed_at', startDate.toISOString())
    .eq('status', 'completed')
    .order('completed_at', { ascending: true })

  return { data, error }
}

export const getProductivityMetrics = async (userId) => {
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  // Get tasks created and completed in last 30 days
  const { data: tasks, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('user_id', userId)
    .gte('created_at', thirtyDaysAgo.toISOString())

  if (error) return { data: null, error }

  // Calculate metrics
  const totalTasks = tasks.length
  const completedTasks = tasks.filter(t => t.status === 'completed').length
  const overdueTasks = tasks.filter(t => 
    t.due_date && 
    new Date(t.due_date) < new Date() && 
    t.status !== 'completed'
  ).length
  
  const completionRate = totalTasks > 0 ? (completedTasks / totalTasks * 100) : 0
  const overdueRate = totalTasks > 0 ? (overdueTasks / totalTasks * 100) : 0

  // Group by priority
  const priorityBreakdown = tasks.reduce((acc, task) => {
    acc[task.priority] = (acc[task.priority] || 0) + 1
    return acc
  }, {})

  // Group by project
  const projectBreakdown = tasks.reduce((acc, task) => {
    const projectName = task.project_id || 'No Project'
    acc[projectName] = (acc[projectName] || 0) + 1
    return acc
  }, {})

  return {
    data: {
      totalTasks,
      completedTasks,
      overdueTasks,
      completionRate: Math.round(completionRate),
      overdueRate: Math.round(overdueRate),
      priorityBreakdown,
      projectBreakdown
    },
    error: null
  }
}

// Weekly review helpers
export const getWeeklyReview = async (userId, weekStart) => {
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('user_id', userId)
    .eq('week_start', weekStart)
    .single()

  return { data, error }
}

export const createWeeklyReview = async (review) => {
  const { data, error } = await supabase
    .from('reviews')
    .insert([review])
    .select()
    .single()

  return { data, error }
}

export const updateWeeklyReview = async (reviewId, updates) => {
  const { data, error } = await supabase
    .from('reviews')
    .update(updates)
    .eq('id', reviewId)
    .select()
    .single()

  return { data, error }
}

// Real-time subscriptions
export const subscribeToTasks = (userId, callback) => {
  return supabase
    .channel(`tasks:user_id=eq.${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'tasks',
        filter: `user_id=eq.${userId}`
      },
      callback
    )
    .subscribe()
}

export const subscribeToProjects = (userId, callback) => {
  return supabase
    .channel(`projects:user_id=eq.${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'projects',
        filter: `user_id=eq.${userId}`
      },
      callback
    )
    .subscribe()
}

// Subscription and billing helpers
export const updateSubscriptionStatus = async (userId, status, metadata = {}) => {
  const updates = {
    subscription_status: status,
    updated_at: new Date().toISOString(),
    ...metadata
  }

  const { data, error } = await updateProfile(userId, updates)
  return { data, error }
}

export const checkTrialStatus = (profile) => {
  if (!profile?.trial_ends_at) return { isActive: false, daysLeft: 0 }
  
  const trialEnd = new Date(profile.trial_ends_at)
  const now = new Date()
  const daysLeft = Math.max(0, Math.ceil((trialEnd - now) / (1000 * 60 * 60 * 24)))
  
  return {
    isActive: daysLeft > 0 && profile.subscription_status === 'free',
    daysLeft
  }
}

export const getStripeCheckoutLink = () => {
  return process.env.NEXT_PUBLIC_STRIPE_CHECKOUT_LINK || process.env.STRIPE_CHECKOUT_LINK
}

// Backup and export helpers
export const exportUserData = async (userId) => {
  try {
    const [tasksResult, projectsResult, contextsResult, reviewsResult, profileResult] = await Promise.all([
      getTasks(userId),
      getProjects(userId),
      getContexts(userId),
      supabase.from('reviews').select('*').eq('user_id', userId),
      getProfile(userId)
    ])

    if (tasksResult.error || projectsResult.error || contextsResult.error || reviewsResult.error || profileResult.error) {
      throw new Error('Failed to export user data')
    }

    return {
      data: {
        profile: profileResult.data,
        tasks: tasksResult.data,
        projects: projectsResult.data,
        contexts: contextsResult.data,
        reviews: reviewsResult.data,
        exported_at: new Date().toISOString()
      },
      error: null
    }
  } catch (error) {
    return { data: null, error }
  }
}

export default supabase