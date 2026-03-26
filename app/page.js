import Link from 'next/link'
import { CheckCircle, BarChart3, Target, Clock, Zap, Star, ArrowRight, Users, Shield, Headphones, Crown } from 'lucide-react'

const STRIPE_CHECKOUT_LINK = process.env.STRIPE_CHECKOUT_LINK

export const metadata = {
  title: 'GTD Pro - Getting Things Done with Advanced Analytics',
  description: 'Transform your productivity with the complete GTD system featuring advanced analytics, metrics, and insights. Get more done with less stress.'
}

export default function HomePage() {
  const features = [
    {
      icon: Target,
      title: 'Complete GTD System',
      description: 'Full implementation of David Allen\'s Getting Things Done methodology with Inbox, Next Actions, Projects, and Reviews.',
      free: true
    },
    {
      icon: CheckCircle,
      title: 'Smart Task Management',
      description: 'Organize tasks by context, priority, and project. Natural language processing for quick task entry.',
      free: true
    },
    {
      icon: BarChart3,
      title: 'Advanced Analytics',
      description: 'Detailed productivity metrics, completion rates, time tracking, and performance insights.',
      free: false
    },
    {
      icon: Clock,
      title: 'Time Tracking',
      description: 'Track time spent on tasks and projects. Identify productivity patterns and optimize your workflow.',
      free: false
    },
    {
      icon: Zap,
      title: 'Productivity Insights',
      description: 'AI-powered recommendations to improve your productivity based on your task completion patterns.',
      free: false
    },
    {
      icon: Star,
      title: 'Weekly Reviews',
      description: 'Automated weekly review reports with actionable insights and productivity recommendations.',
      free: false
    }
  ]

  const testimonials = [
    {
      name: 'Sarah Chen',
      role: 'Product Manager',
      avatar: 'SC',
      quote: 'GTD Pro transformed how I manage my workload. The analytics help me understand my productivity patterns and optimize my workflow.'
    },
    {
      name: 'Michael Rodriguez',
      role: 'Entrepreneur',
      avatar: 'MR',
      quote: 'Finally, a GTD app that gets it right. The reporting features are incredible for tracking progress across multiple projects.'
    },
    {
      name: 'Emily Johnson',
      role: 'Software Engineer',
      avatar: 'EJ',
      quote: 'The context-based task organization is a game-changer. I can focus on what matters most in any given situation.'
    }
  ]

  const faqItems = [
    {
      question: 'What is GTD (Getting Things Done)?',
      answer: 'GTD is a productivity methodology created by David Allen that helps you organize tasks and projects to reduce mental overhead and increase focus. Our app implements the complete GTD system digitally.'
    },
    {
      question: 'What\'s included in the free plan?',
      answer: 'The free plan includes unlimited tasks, projects, basic GTD workflows (Inbox, Next Actions, Projects), and essential task management features. Perfect for getting started with GTD.'
    },
    {
      question: 'What additional features do I get with Pro?',
      answer: 'Pro includes advanced analytics, productivity metrics, time tracking, AI-powered insights, automated weekly reviews, and detailed reporting dashboards to optimize your productivity.'
    },
    {
      question: 'Can I cancel my subscription anytime?',
      answer: 'Yes, you can cancel your Pro subscription at any time. You\'ll continue to have access to Pro features until the end of your billing period, then automatically switch to the free plan.'
    },
    {
      question: 'Is my data secure?',
      answer: 'Absolutely. We use enterprise-grade security with end-to-end encryption, secure data storage, and comply with privacy regulations. Your data is never shared with third parties.'
    },
    {
      question: 'Do you offer customer support?',
      answer: 'Yes! Free users get community support, while Pro users get priority email support with responses within 24 hours. We\'re here to help you succeed with GTD.'
    }
  ]

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-white border-b border-secondary-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-primary-600 rounded-lg">
                  <Target className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-xl font-bold text-secondary-900">GTD Pro</h1>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/dashboard"
                className="text-secondary-600 hover:text-secondary-900 font-medium transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/dashboard"
                className="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700 transition-colors"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-secondary-50 to-primary-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-5xl font-bold text-secondary-900 mb-6 leading-tight">
              Master Your Productivity with
              <span className="text-primary-600"> GTD Pro</span>
            </h1>
            <p className="text-xl text-secondary-600 mb-8 leading-relaxed">
              The complete Getting Things Done system with advanced analytics and insights. 
              Transform overwhelming task lists into organized, actionable workflows that actually get results.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/dashboard"
                className="bg-primary-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-primary-700 transition-colors flex items-center gap-2 w-full sm:w-auto justify-center"
              >
                Start Free Today
                <ArrowRight className="w-5 h-5" />
              </Link>
              <div className="text-secondary-500 text-sm">
                No credit card required • Upgrade anytime
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-12 bg-white border-b border-secondary-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-secondary-500 mb-8">Trusted by productivity enthusiasts worldwide</p>
            <div className="flex items-center justify-center gap-8 opacity-60">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                <span className="font-semibold">10k+</span>
                <span className="text-sm">Active Users</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                <span className="font-semibold">1M+</span>
                <span className="text-sm">Tasks Completed</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5" />
                <span className="font-semibold">4.9</span>
                <span className="text-sm">User Rating</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-secondary-900 mb-4">
              Everything You Need for GTD Success
            </h2>
            <p className="text-xl text-secondary-600 max-w-3xl mx-auto">
              From basic task management to advanced productivity analytics, 
              GTD Pro grows with your needs.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <div
                  key={index}
                  className="bg-white border border-secondary-200 rounded-xl p-8 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`p-3 rounded-lg ${
                      feature.free 
                        ? 'bg-success-100 text-success-600' 
                        : 'bg-primary-100 text-primary-600'
                    }`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-semibold text-secondary-900">
                        {feature.title}
                      </h3>
                      {!feature.free && (
                        <Crown className="w-4 h-4 text-warning-500" />
                      )}
                    </div>
                  </div>
                  <p className="text-secondary-600 leading-relaxed">
                    {feature.description}
                  </p>
                  <div className="mt-4">
                    <span className={`inline-block px-3 py-1 text-xs font-medium rounded-full ${
                      feature.free
                        ? 'bg-success-100 text-success-700'
                        : 'bg-primary-100 text-primary-700'
                    }`}>
                      {feature.free ? 'Free' : 'Pro Only'}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-secondary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-secondary-900 mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-xl text-secondary-600">
              Start free, upgrade when you need advanced analytics
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Free Plan */}
            <div className="bg-white rounded-2xl p-8 border-2 border-secondary-200">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-secondary-900 mb-2">Free</h3>
                <div className="text-4xl font-bold text-secondary-900 mb-2">
                  $0<span className="text-lg font-normal text-secondary-500">/month</span>
                </div>
                <p className="text-secondary-600">Perfect for getting started with GTD</p>
              </div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-success-500 flex-shrink-0" />
                  <span className="text-secondary-700">Unlimited tasks and projects</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-success-500 flex-shrink-0" />
                  <span className="text-secondary-700">Complete GTD workflow</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-success-500 flex-shrink-0" />
                  <span className="text-secondary-700">Context-based organization</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-success-500 flex-shrink-0" />
                  <span className="text-secondary-700">Basic reporting</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-success-500 flex-shrink-0" />
                  <span className="text-secondary-700">Community support</span>
                </li>
              </ul>
              <Link
                href="/dashboard"
                className="block w-full text-center bg-secondary-100 text-secondary-800 px-6 py-3 rounded-lg font-semibold hover:bg-secondary-200 transition-colors"
              >
                Get Started Free
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="bg-white rounded-2xl p-8 border-2 border-primary-300 relative">
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <span className="bg-primary-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                  Most Popular
                </span>
              </div>
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-secondary-900 mb-2 flex items-center justify-center gap-2">
                  Pro
                  <Crown className="w-5 h-5 text-warning-500" />
                </h3>
                <div className="text-4xl font-bold text-secondary-900 mb-2">
                  $9<span className="text-lg font-normal text-secondary-500">/month</span>
                </div>
                <p className="text-secondary-600">Advanced analytics and insights</p>
              </div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-success-500 flex-shrink-0" />
                  <span className="text-secondary-700">Everything in Free</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-success-500 flex-shrink-0" />
                  <span className="text-secondary-700">Advanced productivity analytics</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-success-500 flex-shrink-0" />
                  <span className="text-secondary-700">Time tracking and insights</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-success-500 flex-shrink-0" />
                  <span className="text-secondary-700">AI-powered recommendations</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-success-500 flex-shrink-0" />
                  <span className="text-secondary-700">Automated weekly reviews</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-success-500 flex-shrink-0" />
                  <span className="text-secondary-700">Priority email support</span>
                </li>
              </ul>
              {STRIPE_CHECKOUT_LINK ? (
                <a
                  href={STRIPE_CHECKOUT_LINK}
                  className="block w-full text-center bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
                >
                  Upgrade to Pro
                </a>
              ) : (
                <Link
                  href="/dashboard"
                  className="block w-full text-center bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
                >
                  Start Free Trial
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-secondary-900 mb-4">
              Loved by Productive People
            </h2>
            <p className="text-xl text-secondary-600">
              See how GTD Pro is helping people achieve more
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="bg-secondary-50 rounded-xl p-6 border border-secondary-200"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center font-semibold">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <h4 className="font-semibold text-secondary-900">
                      {testimonial.name}
                    </h4>
                    <p className="text-secondary-600 text-sm">
                      {testimonial.role}
                    </p>
                  </div>
                </div>
                <p className="text-secondary-700 italic">
                  "{testimonial.quote}"
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-secondary-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-secondary-900 mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-xl text-secondary-600">
              Everything you need to know about GTD Pro
            </p>
          </div>
          <div className="space-y-6">
            {faqItems.map((item, index) => (
              <div key={index} className="bg-white rounded-lg p-6 border border-secondary-200">
                <h3 className="text-lg font-semibold text-secondary-900 mb-3">
                  {item.question}
                </h3>
                <p className="text-secondary-600 leading-relaxed">
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">
            Ready to Transform Your Productivity?
          </h2>
          <p className="text-xl text-primary-100 mb-8">
            Join thousands of productive people who have mastered GTD with our platform.
            Start free today and upgrade when you need advanced features.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/dashboard"
              className="bg-white text-primary-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-primary-50 transition-colors flex items-center gap-2 w-full sm:w-auto justify-center"
            >
              Start Your Free Account
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-secondary-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-primary-600 rounded-lg">
                  <Target className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-xl font-bold">GTD Pro</h3>
              </div>
              <p className="text-secondary-400 leading-relaxed mb-4">
                The complete Getting Things Done system with advanced analytics and insights. 
                Built by productivity enthusiasts, for productivity enthusiasts.
              </p>
              <div className="flex items-center gap-4">
                <Shield className="w-5 h-5 text-primary-400" />
                <span className="text-secondary-300 text-sm">Enterprise-grade security</span>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-secondary-400">
                <li><Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link></li>
                <li><Link href="/metrics" className="hover:text-white transition-colors">Analytics</Link></li>
                <li><span className="cursor-not-allowed">Mobile App</span></li>
                <li><span className="cursor-not-allowed">Integrations</span></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-secondary-400">
                <li className="flex items-center gap-2">
                  <Headphones className="w-4 h-4" />
                  <span>24/7 Support</span>
                </li>
                <li><span className="cursor-not-allowed">Help Center</span></li>
                <li><span className="cursor-not-allowed">GTD Guide</span></li>
                <li><span className="cursor-not-allowed">Community</span></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-secondary-800 mt-12 pt-8 text-center text-secondary-400">
            <p>&copy; 2024 GTD Pro by The Hive. Built with ❤️ for productivity enthusiasts.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}