'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { 
  Shield, 
  Users, 
  Package, 
  Zap, 
  ArrowRight,
  Key,
  BarChart3,
  Globe
} from 'lucide-react'

const features = [
  {
    icon: Shield,
    title: 'Secure Authentication',
    description: 'JWT-based authentication with role-based access control for admins and customers.',
  },
  {
    icon: Package,
    title: 'Subscription Management',
    description: 'Create, assign, and manage subscription packs with flexible validity periods.',
  },
  {
    icon: Users,
    title: 'Customer Portal',
    description: 'Self-service portal for customers to manage their subscriptions and profile.',
  },
  {
    icon: Key,
    title: 'SDK Integration',
    description: 'API key authentication for seamless integration with mobile and desktop apps.',
  },
  {
    icon: BarChart3,
    title: 'Analytics Dashboard',
    description: 'Real-time insights into subscription metrics, revenue, and customer activity.',
  },
  {
    icon: Globe,
    title: 'Multi-platform Support',
    description: 'RESTful APIs supporting Android, iOS, and JavaScript SDKs.',
  },
]

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <header className="relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-violet-600/20 rounded-full blur-[100px]" />
          <div className="absolute top-40 right-20 w-96 h-96 bg-fuchsia-600/20 rounded-full blur-[120px]" />
          <div className="absolute bottom-20 left-1/3 w-80 h-80 bg-orange-500/10 rounded-full blur-[100px]" />
        </div>

        <nav className="relative z-10 container mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white">LicenseHub</span>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-4"
            >
              <Link href="/admin/login" className="btn-secondary text-sm">
                Admin Portal
              </Link>
              <Link href="/customer/login" className="btn-primary text-sm">
                Customer Login
              </Link>
            </motion.div>
          </div>
        </nav>

        <div className="relative z-10 container mx-auto px-6 py-24 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl md:text-7xl font-extrabold mb-6">
              <span className="text-white">Modern </span>
              <span className="gradient-text">License</span>
              <br />
              <span className="text-white">Management</span>
            </h1>
            <p className="text-xl text-white/60 max-w-2xl mx-auto mb-10">
              Streamline your subscription lifecycle with powerful admin controls, 
              customer self-service, and seamless SDK integration.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/customer/signup" className="btn-primary inline-flex items-center gap-2">
                Get Started <ArrowRight className="w-5 h-5" />
              </Link>
              <Link href="#features" className="btn-secondary inline-flex items-center gap-2">
                Learn More
              </Link>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="grid grid-cols-3 gap-8 max-w-3xl mx-auto mt-20"
          >
            {[
              { value: '99.9%', label: 'Uptime' },
              { value: '50K+', label: 'Active Licenses' },
              { value: '<100ms', label: 'API Response' },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-3xl md:text-4xl font-bold gradient-text">{stat.value}</div>
                <div className="text-white/50 text-sm mt-1">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </header>

      {/* Features Section */}
      <section id="features" className="relative py-24">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Everything You Need
            </h2>
            <p className="text-white/60 max-w-2xl mx-auto">
              A complete solution for managing licenses, subscriptions, and customer relationships.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card hover:scale-[1.02] transition-transform cursor-default"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-violet-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-white/60 text-sm">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-24">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="glass-card rounded-3xl p-12 text-center relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-violet-600/10 to-fuchsia-600/10" />
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Ready to Get Started?
              </h2>
              <p className="text-white/60 max-w-xl mx-auto mb-8">
                Join thousands of businesses managing their licenses efficiently.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/customer/signup" className="btn-primary inline-flex items-center gap-2">
                  Create Account <ArrowRight className="w-5 h-5" />
                </Link>
                <Link href="/admin/login" className="btn-secondary">
                  Admin Access
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-12">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-white">LicenseHub</span>
            </div>
            <p className="text-white/40 text-sm">
              © {new Date().getFullYear()} License Management System. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
