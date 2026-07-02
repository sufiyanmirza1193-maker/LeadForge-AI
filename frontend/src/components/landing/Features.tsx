import { useRef } from 'react'
import { motion, useInView } from 'motion/react'
import {
  Building2,
  PackageSearch,
  Palette,
  Search,
  Globe,
  MessageSquare,
  TrendingUp,
  Shield,
  Zap,
} from 'lucide-react'

const modules = [
  {
    icon: Building2,
    title: 'Business Finder',
    description: 'Discover businesses worldwide using intelligent keyword and location search. Collect company details, contacts, and social profiles automatically.',
    features: ['Smart keyword search', 'Location-based discovery', 'Auto-collect business data', 'Export to Sheets, CSV, Excel'],
    gradient: 'from-blue-500/20 to-blue-600/5',
    iconColor: 'text-blue-500',
  },
  {
    icon: PackageSearch,
    title: 'Supplier Finder',
    description: 'Locate manufacturers, wholesalers, and distributors near you. Compare suppliers, check MOQs, and initiate bulk purchase requests.',
    features: ['Find nearby suppliers', 'Category-based filtering', 'Bulk purchase requests', 'Supplier verification'],
    gradient: 'from-emerald-500/20 to-emerald-600/5',
    iconColor: 'text-emerald-500',
  },
  {
    icon: Palette,
    title: 'Creator Hub',
    description: 'Connect with creators across niches and platforms. Launch campaigns, send collaboration invites, and communicate in real-time.',
    features: ['Creator marketplace', 'Campaign management', 'Real-time messaging', 'AI-powered matching'],
    gradient: 'from-violet-500/20 to-violet-600/5',
    iconColor: 'text-violet-500',
  },
]

const capabilities = [
  { icon: Search, title: 'AI Lead Scoring', description: 'Prioritize leads with intelligent scoring based on engagement signals' },
  { icon: Globe, title: 'Global Coverage', description: 'Search businesses and suppliers across 195+ countries worldwide' },
  { icon: MessageSquare, title: 'Smart Messaging', description: 'AI-powered reply suggestions, translations, and summaries' },
  { icon: TrendingUp, title: 'Analytics Dashboard', description: 'Track performance with real-time metrics and visual insights' },
  { icon: Shield, title: 'Enterprise Security', description: 'Role-based access control, JWT auth, and data encryption' },
  { icon: Zap, title: 'Automation Ready', description: 'n8n workflows and AI agents for hands-free operations' },
]

export function Features() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section id="features" className="relative py-24 lg:py-32" ref={ref}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <span className="inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-4">
            Core Modules
          </span>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Three Powerful Modules,{' '}
            <span className="gradient-text">One Platform</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Everything you need to find leads, source suppliers, and collaborate with creators.
          </p>
        </motion.div>

        {/* Module Cards */}
        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {modules.map((mod, index) => (
            <motion.div
              key={mod.title}
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.2 + index * 0.15 }}
              className="group relative"
            >
              <div className="glass-card rounded-2xl p-8 h-full transition-all duration-300 hover:glow-sm hover:-translate-y-1">
                {/* Icon */}
                <div className={`inline-flex rounded-xl bg-gradient-to-br ${mod.gradient} p-3 mb-6`}>
                  <mod.icon className={`size-6 ${mod.iconColor}`} />
                </div>

                {/* Content */}
                <h3 className="text-xl font-semibold mb-3">{mod.title}</h3>
                <p className="text-muted-foreground mb-6 text-sm leading-relaxed">{mod.description}</p>

                {/* Feature list */}
                <ul className="space-y-2">
                  {mod.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <div className="size-1.5 rounded-full bg-primary/60" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Capabilities Grid */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.7 }}
          className="mt-24"
        >
          <h3 className="text-center text-2xl font-bold mb-12">
            Built for <span className="gradient-text">Enterprise Scale</span>
          </h3>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {capabilities.map((cap, index) => (
              <motion.div
                key={cap.title}
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: 0.8 + index * 0.1 }}
                className="flex gap-4 rounded-xl border border-border/50 bg-card/50 p-5 transition-colors hover:bg-card"
              >
                <div className="flex-shrink-0">
                  <cap.icon className="size-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold mb-1">{cap.title}</h4>
                  <p className="text-sm text-muted-foreground">{cap.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
