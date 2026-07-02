import { Link } from 'react-router'
import { motion } from 'motion/react'
import { ArrowRight, Sparkles, Building2, Users, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Background Effects */}
      <div className="absolute inset-0 gradient-mesh" />
      <div className="absolute top-1/4 left-1/4 size-96 rounded-full bg-primary/5 blur-3xl animate-pulse-glow" />
      <div className="absolute bottom-1/4 right-1/4 size-72 rounded-full bg-info/5 blur-3xl animate-float-delayed" />

      {/* Floating Orbs */}
      <motion.div
        className="absolute top-20 right-[15%] size-3 rounded-full bg-primary/40"
        animate={{ y: [0, -30, 0], opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute top-40 left-[10%] size-2 rounded-full bg-info/40"
        animate={{ y: [0, -20, 0], opacity: [0.3, 0.8, 0.3] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
      />
      <motion.div
        className="absolute bottom-40 right-[20%] size-4 rounded-full bg-primary/30"
        animate={{ y: [0, -25, 0], opacity: [0.2, 0.6, 0.2] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
      />

      {/* Content */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-8 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm text-primary"
        >
          <Sparkles className="size-4" />
          <span className="font-medium">AI-Powered B2B Growth Platform</span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl"
        >
          Find Businesses.{' '}
          <br className="hidden sm:block" />
          <span className="gradient-text">Connect Smarter.</span>
          <br className="hidden sm:block" />
          Grow Faster.
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl"
        >
          The intelligent ecosystem that connects businesses, suppliers, and creators.
          Discover leads, find suppliers, and collaborate with creators — all powered by AI.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center"
        >
          <Link to="/register">
            <Button
              size="lg"
              className="gradient-primary text-white border-0 glow-md px-8 py-6 text-base font-semibold hover:opacity-90 transition-opacity"
            >
              Start Free Trial
              <ArrowRight className="ml-2 size-5" />
            </Button>
          </Link>
          <a href="#how-it-works">
            <Button
              variant="outline"
              size="lg"
              className="px-8 py-6 text-base font-semibold"
            >
              See How It Works
            </Button>
          </a>
        </motion.div>

        {/* Social Proof */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.7 }}
          className="mt-16 flex flex-col items-center gap-8 sm:flex-row sm:justify-center"
        >
          <div className="flex items-center gap-2 text-muted-foreground">
            <Building2 className="size-5 text-primary" />
            <span className="text-sm font-medium">10,000+ Businesses</span>
          </div>
          <div className="hidden sm:block h-6 w-px bg-border" />
          <div className="flex items-center gap-2 text-muted-foreground">
            <Users className="size-5 text-primary" />
            <span className="text-sm font-medium">5,000+ Creators</span>
          </div>
          <div className="hidden sm:block h-6 w-px bg-border" />
          <div className="flex items-center gap-2 text-muted-foreground">
            <TrendingUp className="size-5 text-primary" />
            <span className="text-sm font-medium">150% Avg Growth</span>
          </div>
        </motion.div>

        {/* Dashboard Preview */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.8 }}
          className="relative mx-auto mt-20 max-w-5xl"
        >
          <div className="absolute -inset-4 rounded-2xl bg-gradient-to-r from-primary/20 via-primary/5 to-info/20 blur-xl" />
          <div className="relative overflow-hidden rounded-xl border border-border/50 glass-card shadow-2xl">
            {/* Mock Dashboard Preview */}
            <div className="aspect-[16/9] bg-gradient-to-br from-background to-muted/30 p-6">
              <div className="flex gap-2 mb-4">
                <div className="size-3 rounded-full bg-destructive/60" />
                <div className="size-3 rounded-full bg-warning/60" />
                <div className="size-3 rounded-full bg-success/60" />
              </div>
              <div className="grid grid-cols-4 gap-4 mb-4">
                {[
                  { label: 'Leads Found', value: '2,847', color: 'from-primary/20 to-primary/5' },
                  { label: 'Suppliers', value: '1,234', color: 'from-success/20 to-success/5' },
                  { label: 'Creators', value: '856', color: 'from-info/20 to-info/5' },
                  { label: 'Campaigns', value: '42', color: 'from-warning/20 to-warning/5' },
                ].map((stat) => (
                  <div key={stat.label} className={`rounded-lg bg-gradient-to-br ${stat.color} p-4 border border-border/30`}>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                    <p className="text-xl font-bold mt-1">{stat.value}</p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2 rounded-lg bg-card/50 border border-border/30 p-4 h-32">
                  <p className="text-xs text-muted-foreground mb-2">Lead Activity</p>
                  <div className="flex items-end gap-1 h-20">
                    {[40, 65, 35, 80, 55, 90, 70, 45, 85, 60, 75, 95].map((h, i) => (
                      <div key={i} className="flex-1 rounded-sm bg-primary/30" style={{ height: `${h}%` }} />
                    ))}
                  </div>
                </div>
                <div className="rounded-lg bg-card/50 border border-border/30 p-4 h-32">
                  <p className="text-xs text-muted-foreground mb-2">Sources</p>
                  <div className="flex items-center justify-center h-20">
                    <div className="size-16 rounded-full border-4 border-primary/40 border-t-primary" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
