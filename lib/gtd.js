/**
 * GTD (Getting Things Done) Methodology Helper Functions
 * Implementation of David Allen's GTD system with digital enhancements
 */

import { format, isToday, isTomorrow, isPast, parseISO, addDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns'

// GTD System Core Principles
export const GTD_PRINCIPLES = {
  CAPTURE: 'capture',
  CLARIFY: 'clarify', 
  ORGANIZE: 'organize',
  REFLECT: 'reflect',
  ENGAGE: 'engage'
}

// GTD Lists and Categories
export const GTD_LISTS = {
  INBOX: 'inbox',
  NEXT_ACTIONS: 'next_actions',
  WAITING_FOR: 'waiting_for',
  PROJECTS: 'projects',
  SOMEDAY_MAYBE: 'someday_maybe',
  REFERENCE: 'reference',
  TICKLER: 'tickler'
}

// Task Statuses aligned with GTD
export const TASK_STATUSES = {
  INBOX: 'inbox',           // Unclarified items
  NEXT_ACTION: 'next_action', // Single actionable steps
  PROJECT: 'project',       // Multi-step outcomes
  WAITING_FOR: 'waiting_for', // Delegated or dependent items
  SOMEDAY_MAYBE: 'someday_maybe', // Future possibilities
  REFERENCE: 'reference',   // Support material
  COMPLETED: 'completed',   // Done items
  CANCELLED: 'cancelled'    // Abandoned items
}

// Priority levels (GTD uses contexts more than priorities)
export const PRIORITIES = {
  LOW: 'low',
  MEDIUM: 'medium', 
  HIGH: 'high',
  URGENT: 'urgent'
}

// Common GTD Contexts
export const DEFAULT_CONTEXTS = [
  { name: '@calls', description: 'Phone calls to make' },
  { name: '@computer', description: 'Tasks requiring computer' },
  { name: '@errands', description: 'Tasks to do while out' },
  { name: '@home', description: 'Tasks to do at home' },
  { name: '@office', description: 'Tasks to do at office' },
  { name: '@online', description: 'Internet-based tasks' },
  { name: '@reading', description: 'Reading and review tasks' },
  { name: '@waiting_for', description: 'Waiting for others' },
  { name: '@agendas', description: 'Discussion topics for meetings' }
]

// GTD System Implementation
export const gtdSystem = {
  
  /**
   * CAPTURE: Process inbox items according to GTD methodology
   */
  processInboxItem(item, decision) {
    const processed = { ...item }
    
    switch (decision.type) {
      case 'actionable':
        if (decision.timeRequired <= 2) {
          // Do it now (2-minute rule)
          processed.status = TASK_STATUSES.COMPLETED
          processed.completed_at = new Date().toISOString()
        } else if (decision.isProject) {
          // Convert to project
          processed.status = TASK_STATUSES.PROJECT
          processed.is_project = true
        } else {
          // Add to Next Actions
          processed.status = TASK_STATUSES.NEXT_ACTION
        }
        break
        
      case 'delegate':
        processed.status = TASK_STATUSES.WAITING_FOR
        processed.delegated_to = decision.delegateTo
        processed.delegated_at = new Date().toISOString()
        break
        
      case 'defer':
        if (decision.specificDate) {
          processed.status = TASK_STATUSES.NEXT_ACTION
          processed.due_date = decision.deferDate
        } else {
          processed.status = TASK_STATUSES.SOMEDAY_MAYBE
        }
        break
        
      case 'reference':
        processed.status = TASK_STATUSES.REFERENCE
        break
        
      case 'trash':
        processed.status = TASK_STATUSES.CANCELLED
        break
        
      default:
        // Keep in inbox for further clarification
        processed.status = TASK_STATUSES.INBOX
    }
    
    processed.processed_at = new Date().toISOString()
    return processed
  },

  /**
   * CLARIFY: Determine what items mean and what action is required
   */
  clarifyTask(task) {
    const clarified = { ...task }
    
    // Auto-detect project indicators
    const projectIndicators = [
      'plan', 'organize', 'research', 'develop', 'create',
      'implement', 'launch', 'complete', 'finish', 'deliver'
    ]
    
    const hasProjectIndicator = projectIndicators.some(indicator => 
      task.title?.toLowerCase().includes(indicator) || 
      task.description?.toLowerCase().includes(indicator)
    )
    
    if (hasProjectIndicator && !task.is_project) {
      clarified.suggested_status = TASK_STATUSES.PROJECT
      clarified.clarification_notes = 'This appears to be a multi-step project'
    }
    
    // Suggest contexts based on content
    clarified.suggested_contexts = this.suggestContexts(task)
    
    return clarified
  },

  /**
   * ORGANIZE: Suggest appropriate contexts and categories
   */
  suggestContexts(task) {
    const content = `${task.title} ${task.description || ''}`.toLowerCase()
    const suggestions = []
    
    // Context detection patterns
    const contextPatterns = {
      '@calls': ['call', 'phone', 'ring', 'contact', 'speak with'],
      '@computer': ['type', 'email', 'document', 'spreadsheet', 'code', 'design'],
      '@errands': ['buy', 'pickup', 'drop off', 'store', 'bank', 'post office'],
      '@home': ['clean', 'organize', 'fix', 'repair', 'garden', 'family'],
      '@office': ['meeting', 'presentation', 'report', 'colleague', 'boss'],
      '@online': ['website', 'internet', 'download', 'upload', 'social media'],
      '@reading': ['read', 'review', 'study', 'research', 'article', 'book'],
      '@waiting_for': ['waiting', 'pending', 'follow up', 'response']
    }
    
    for (const [context, patterns] of Object.entries(contextPatterns)) {
      if (patterns.some(pattern => content.includes(pattern))) {
        suggestions.push(context)
      }
    }
    
    return suggestions
  },

  /**
   * REFLECT: Weekly review functions
   */
  generateWeeklyReview(tasks, projects) {
    const now = new Date()
    const weekStart = startOfWeek(now)
    const weekEnd = endOfWeek(now)
    
    const weekTasks = tasks.filter(task => {
      const createdAt = parseISO(task.created_at)
      return createdAt >= weekStart && createdAt <= weekEnd
    })
    
    const completedThisWeek = weekTasks.filter(task => task.status === TASK_STATUSES.COMPLETED)
    const overdueItems = tasks.filter(task => {
      if (!task.due_date) return false
      const dueDate = parseISO(task.due_date)
      return isPast(dueDate) && task.status !== TASK_STATUSES.COMPLETED
    })
    
    const stuckProjects = projects.filter(project => {
      const projectTasks = tasks.filter(task => task.project_id === project.id)
      const recentActivity = projectTasks.some(task => {
        if (task.updated_at) {
          const updatedAt = parseISO(task.updated_at)
          return updatedAt >= addDays(now, -7)
        }
        return false
      })
      return !recentActivity && project.status === 'active'
    })
    
    return {
      period: `${format(weekStart, 'MMM d')} - ${format(weekEnd, 'MMM d, yyyy')}`,
      tasksCreated: weekTasks.length,
      tasksCompleted: completedThisWeek.length,
      completionRate: weekTasks.length > 0 ? (completedThisWeek.length / weekTasks.length) * 100 : 0,
      overdueItems: overdueItems.length,
      stuckProjects: stuckProjects.length,
      recommendations: this.generateRecommendations(tasks, projects)
    }
  },

  /**
   * ENGAGE: Help choose what to work on next
   */
  getNextActions(tasks, context = null, timeAvailable = null, energyLevel = 'medium') {
    let availableActions = tasks.filter(task => 
      task.status === TASK_STATUSES.NEXT_ACTION && 
      !task.completed_at
    )
    
    // Filter by context if specified
    if (context) {
      availableActions = availableActions.filter(task => 
        task.context?.includes(context)
      )
    }
    
    // Filter by time available
    if (timeAvailable) {
      availableActions = availableActions.filter(task => 
        !task.estimated_duration || task.estimated_duration <= timeAvailable
      )
    }
    
    // Sort by priority and due date
    availableActions.sort((a, b) => {
      // First sort by overdue status
      const aOverdue = a.due_date && isPast(parseISO(a.due_date))
      const bOverdue = b.due_date && isPast(parseISO(b.due_date))
      if (aOverdue && !bOverdue) return -1
      if (!aOverdue && bOverdue) return 1
      
      // Then by due today
      const aDueToday = a.due_date && isToday(parseISO(a.due_date))
      const bDueToday = b.due_date && isToday(parseISO(b.due_date))
      if (aDueToday && !bDueToday) return -1
      if (!aDueToday && bDueToday) return 1
      
      // Then by priority
      const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 }
      const aPriority = priorityOrder[a.priority] || 2
      const bPriority = priorityOrder[b.priority] || 2
      
      return bPriority - aPriority
    })
    
    return availableActions.slice(0, 10) // Return top 10 actions
  },

  /**
   * Generate productivity insights and recommendations
   */
  generateRecommendations(tasks, projects) {
    const recommendations = []
    const now = new Date()
    
    // Check for overdue items
    const overdueCount = tasks.filter(task => {
      if (!task.due_date) return false
      const dueDate = parseISO(task.due_date)
      return isPast(dueDate) && task.status !== TASK_STATUSES.COMPLETED
    }).length
    
    if (overdueCount > 0) {
      recommendations.push({
        type: 'urgent',
        message: `You have ${overdueCount} overdue item${overdueCount > 1 ? 's' : ''}. Consider renegotiating deadlines or breaking them into smaller tasks.`,
        action: 'review_overdue'
      })
    }
    
    // Check inbox size
    const inboxSize = tasks.filter(task => task.status === TASK_STATUSES.INBOX).length
    if (inboxSize > 10) {
      recommendations.push({
        type: 'process',
        message: `Your inbox has ${inboxSize} items. Consider doing a capture and clarify session.`,
        action: 'process_inbox'
      })
    }
    
    // Check for projects without next actions
    const projectsWithoutActions = projects.filter(project => {
      if (project.status !== 'active') return false
      const projectTasks = tasks.filter(task => 
        task.project_id === project.id && 
        task.status === TASK_STATUSES.NEXT_ACTION
      )
      return projectTasks.length === 0
    })
    
    if (projectsWithoutActions.length > 0) {
      recommendations.push({
        type: 'clarify',
        message: `${projectsWithoutActions.length} active project${projectsWithoutActions.length > 1 ? 's' : ''} ha${projectsWithoutActions.length > 1 ? 've' : 's'} no next actions defined.`,
        action: 'define_next_actions'
      })
    }
    
    // Check completion patterns
    const recentTasks = tasks.filter(task => {
      if (!task.completed_at) return false
      const completedAt = parseISO(task.completed_at)
      return completedAt >= addDays(now, -7)
    })
    
    if (recentTasks.length < 5) {
      recommendations.push({
        type: 'motivate',
        message: 'You\'ve completed fewer tasks this week. Consider breaking large tasks into smaller, more manageable actions.',
        action: 'break_down_tasks'
      })
    }
    
    return recommendations
  },

  /**
   * Calculate productivity metrics
   */
  calculateMetrics(tasks, projects, dateRange = 30) {
    const now = new Date()
    const rangeStart = addDays(now, -dateRange)
    
    const rangeTasks = tasks.filter(task => {
      const createdAt = parseISO(task.created_at)
      return createdAt >= rangeStart
    })
    
    const completedTasks = rangeTasks.filter(task => task.status === TASK_STATUSES.COMPLETED)
    const totalTasks = rangeTasks.length
    
    // Completion rate
    const completionRate = totalTasks > 0 ? (completedTasks.length / totalTasks) * 100 : 0
    
    // Average time to completion
    const completionTimes = completedTasks
      .filter(task => task.completed_at && task.created_at)
      .map(task => {
        const created = parseISO(task.created_at)
        const completed = parseISO(task.completed_at)
        return (completed.getTime() - created.getTime()) / (1000 * 60 * 60 * 24) // days
      })
    
    const avgCompletionTime = completionTimes.length > 0 
      ? completionTimes.reduce((sum, time) => sum + time, 0) / completionTimes.length 
      : 0
    
    // Context distribution
    const contextDistribution = {}
    completedTasks.forEach(task => {
      if (task.context) {
        task.context.forEach(ctx => {
          contextDistribution[ctx] = (contextDistribution[ctx] || 0) + 1
        })
      }
    })
    
    // Priority distribution
    const priorityDistribution = {
      low: 0,
      medium: 0,
      high: 0,
      urgent: 0
    }
    
    completedTasks.forEach(task => {
      const priority = task.priority || 'medium'
      priorityDistribution[priority]++
    })
    
    // Weekly productivity trend (last 4 weeks)
    const weeklyTrend = []
    for (let i = 3; i >= 0; i--) {
      const weekStart = addDays(now, -7 * (i + 1))
      const weekEnd = addDays(now, -7 * i)
      const weekTasks = tasks.filter(task => {
        if (!task.completed_at) return false
        const completed = parseISO(task.completed_at)
        return completed >= weekStart && completed < weekEnd
      })
      
      weeklyTrend.push({
        week: format(weekStart, 'MMM d'),
        completed: weekTasks.length
      })
    }
    
    return {
      totalTasks,
      completedTasks: completedTasks.length,
      completionRate: Math.round(completionRate),
      avgCompletionTime: Math.round(avgCompletionTime * 10) / 10,
      contextDistribution,
      priorityDistribution,
      weeklyTrend,
      activeProjects: projects.filter(p => p.status === 'active').length,
      completedProjects: projects.filter(p => p.status === 'completed').length
    }
  },

  /**
   * Generate daily/weekly planning suggestions
   */
  generatePlanSuggestions(tasks, projects) {
    const suggestions = {
      today: [],
      thisWeek: [],
      projects: []
    }
    
    // Today's suggestions
    const todayTasks = tasks.filter(task => {
      if (!task.due_date) return false
      return isToday(parseISO(task.due_date)) && task.status === TASK_STATUSES.NEXT_ACTION
    })
    
    suggestions.today = todayTasks.slice(0, 5)
    
    // This week's suggestions
    const thisWeekTasks = tasks.filter(task => {
      if (!task.due_date) return false
      const dueDate = parseISO(task.due_date)
      const weekEnd = addDays(new Date(), 7)
      return dueDate <= weekEnd && task.status === TASK_STATUSES.NEXT_ACTION
    })
    
    suggestions.thisWeek = thisWeekTasks.slice(0, 10)
    
    // Project suggestions (projects needing attention)
    const stuckProjects = projects.filter(project => {
      if (project.status !== 'active') return false
      
      const projectTasks = tasks.filter(task => task.project_id === project.id)
      const nextActions = projectTasks.filter(task => task.status === TASK_STATUSES.NEXT_ACTION)
      
      return nextActions.length === 0
    })
    
    suggestions.projects = stuckProjects.slice(0, 5)
    
    return suggestions
  },

  /**
   * Validate GTD implementation
   */
  validateGTDImplementation(tasks, projects) {
    const issues = []
    
    // Check for inbox overflow
    const inboxSize = tasks.filter(task => task.status === TASK_STATUSES.INBOX).length
    if (inboxSize > 20) {
      issues.push({
        severity: 'warning',
        message: 'Inbox is getting large. Schedule time to process items.',
        fix: 'Process inbox items using the clarify workflow'
      })
    }
    
    // Check for projects without outcomes
    const projectsWithoutOutcomes = projects.filter(project => 
      !project.description || project.description.length < 10
    )
    
    if (projectsWithoutOutcomes.length > 0) {
      issues.push({
        severity: 'info',
        message: `${projectsWithoutOutcomes.length} projects need clearer outcome definitions.`,
        fix: 'Define specific, measurable outcomes for each project'
      })
    }
    
    // Check for old waiting_for items
    const oldWaitingFor = tasks.filter(task => {
      if (task.status !== TASK_STATUSES.WAITING_FOR) return false
      if (!task.updated_at) return false
      const updated = parseISO(task.updated_at)
      return addDays(updated, 14) < new Date()
    })
    
    if (oldWaitingFor.length > 0) {
      issues.push({
        severity: 'action',
        message: `${oldWaitingFor.length} items have been waiting for over 2 weeks.`,
        fix: 'Follow up on delegated items or move to someday/maybe'
      })
    }
    
    return issues
  }
}

// Export commonly used functions
export const {
  processInboxItem,
  clarifyTask,
  suggestContexts,
  generateWeeklyReview,
  getNextActions,
  generateRecommendations,
  calculateMetrics,
  generatePlanSuggestions,
  validateGTDImplementation
} = gtdSystem

// Export default
export default gtdSystem