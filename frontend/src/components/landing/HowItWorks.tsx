import { useRef } from 'react'
import { motion, useInView } from 'motion/react'
import { Search, Filter, Send, BarChart3 } from 'lucide-react'

const steps = [
  {
    step: '01',
    icon: Search,
    title: 'Search & Discover',
    description: 'Enter keywords and location to instantly find businesses, suppliers, or creators matching your needs.',
  },
  {
    step: '02',
    icon: Filter,
    title: 'Filter & Score',
    description: 'AI automatically scores and ranks results. Filter by category, rating, location, and availability.',
  },
  {
    step: '03',
    icon: Send,
    title: 'Connect & Collaborate',
    description: 'Save leads, send messages, create campaigns, and start collaborating — all from one platform.',
  },
  {
    step: '04',
    icon: BarChart3,
    title: 'Track & Grow',
    description: 'Monitor your pipeline with real-time analytics. Export data and let AI agents optimize your outreach.',
  },
]

export function HowItWorks() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section id="how-it-works" className="relative py-24 lg:py-32 bg-muted/30" ref={ref}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <span className="inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-4">
            Simple Process
          </span>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            How <span className="gradient-text">LeadForge AI</span> Works
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            From search to conversion in four simple steps.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((item, index) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.2 + index * 0.15 }}
              className="relative text-center"
            >
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="absolute top-12 left-[calc(50%+2rem)] right-0 hidden h-px bg-gradient-to-r from-primary/30 to-transparent lg:block" />
              )}

              {/* Step number */}
              <div className="relative mx-auto mb-6">
                <div className="mx-auto flex size-24 items-center justify-center rounded-2xl glass-card transition-all duration-300 hover:glow-sm">
                  <item.icon className="size-8 text-primary" />
                </div>
                <span className="absolute -top-2 -right-2 flex size-8 items-center justify-center rounded-full gradient-primary text-xs font-bold text-white glow-sm">
                  {item.step}
                </span>
              </div>

              <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
