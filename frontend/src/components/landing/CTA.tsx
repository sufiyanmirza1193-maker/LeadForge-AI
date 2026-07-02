import { useRef } from 'react'
import { motion, useInView } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

export function CTA() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section className="relative py-24 lg:py-32" ref={ref}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="relative overflow-hidden rounded-3xl gradient-primary p-12 lg:p-20 text-center"
        >
          {/* Background decorations */}
          <div className="absolute top-0 left-0 size-64 rounded-full bg-white/10 -translate-x-1/2 -translate-y-1/2 blur-3xl" />
          <div className="absolute bottom-0 right-0 size-64 rounded-full bg-white/10 translate-x-1/2 translate-y-1/2 blur-3xl" />

          <div className="relative z-10">
            <h2 className="text-3xl font-extrabold text-white sm:text-4xl lg:text-5xl">
              Ready to Supercharge
              <br />
              Your B2B Growth?
            </h2>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-white/80">
              Join thousands of businesses already using LeadForge AI to find leads,
              connect with suppliers, and collaborate with top creators.
            </p>
            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Link to="/register">
                <Button
                  size="lg"
                  className="bg-white text-primary border-0 hover:bg-white/90 px-8 py-6 text-base font-semibold"
                >
                  Get Started Free
                  <ArrowRight className="ml-2 size-5" />
                </Button>
              </Link>
              <a href="#pricing">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-white/30 text-white hover:bg-white/10 px-8 py-6 text-base font-semibold"
                >
                  View Pricing
                </Button>
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
