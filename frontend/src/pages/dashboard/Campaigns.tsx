import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Megaphone,
  Plus,
  DollarSign,
  Calendar,
  Users,
  Target,
  Sparkles,
  CheckCircle2,
  Send,
  Loader2,
  Video,
  Briefcase,
  Globe,
  Share2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { campaignService, type Campaign } from '@/services/campaignService'

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form state
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [budget, setBudget] = useState('')
  const [timeline, setTimeline] = useState('')
  const [deliverables, setDeliverables] = useState('')
  const [platforms, setPlatforms] = useState('Instagram, YouTube')
  const [targetAudience, setTargetAudience] = useState('')
  const [requirements, setRequirements] = useState('')

  const fetchCampaigns = async () => {
    setIsLoading(true)
    try {
      const list = await campaignService.getCampaigns()
      setCampaigns(list)
    } catch (err) {
      console.error('Failed to load campaigns', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchCampaigns()
  }, [])

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !description || !budget) return

    setIsSubmitting(true)
    try {
      await campaignService.createCampaign({
        title,
        description,
        budget: parseFloat(budget) || 5000,
        timeline: timeline || '30 Days',
        deliverables: deliverables || '1 Video + 2 Posts',
        required_platforms: platforms,
        target_audience: targetAudience,
        requirements: requirements
      })
      setIsCreating(false)
      // reset form
      setTitle('')
      setDescription('')
      setBudget('')
      setTimeline('')
      setDeliverables('')
      await fetchCampaigns()
    } catch (err) {
      console.error('Failed to create campaign', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const getPlatformIcons = (platformStr: string) => {
    const list = platformStr.split(',').map(s => s.trim().toLowerCase())
    return (
      <div className="flex items-center gap-1.5">
        {list.some(p => p.includes('youtube') || p.includes('video')) && (
          <span className="inline-flex items-center gap-1 rounded-md bg-red-500/10 px-2 py-0.5 text-[11px] font-semibold text-red-400 border border-red-500/20">
            <Video className="size-3" /> YouTube
          </span>
        )}
        {list.some(p => p.includes('linkedin')) && (
          <span className="inline-flex items-center gap-1 rounded-md bg-blue-500/10 px-2 py-0.5 text-[11px] font-semibold text-blue-400 border border-blue-500/20">
            <Briefcase className="size-3" /> LinkedIn
          </span>
        )}
        {list.some(p => p.includes('instagram') || p.includes('insta')) && (
          <span className="inline-flex items-center gap-1 rounded-md bg-pink-500/10 px-2 py-0.5 text-[11px] font-semibold text-pink-400 border border-pink-500/20">
            <Globe className="size-3" /> Instagram
          </span>
        )}
        {list.some(p => p.includes('tiktok') || p.includes('twitter') || p.includes('x')) && (
          <span className="inline-flex items-center gap-1 rounded-md bg-purple-500/10 px-2 py-0.5 text-[11px] font-semibold text-purple-400 border border-purple-500/20">
            <Share2 className="size-3" /> Social
          </span>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl flex items-center gap-2.5">
            <Megaphone className="size-7 text-primary" />
            Campaign Management System
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Create multi-channel influencer & B2B collaboration campaigns, manage budgets, and track creator invitations.
          </p>
        </div>
        <Button onClick={() => setIsCreating(true)} className="gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/30 font-semibold">
          <Plus className="size-4" /> Create Campaign
        </Button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-sidebar-border bg-sidebar/50 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between text-muted-foreground text-xs font-semibold">
            <span>ACTIVE CAMPAIGNS</span>
            <Sparkles className="size-4 text-primary" />
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">{campaigns.length}</p>
          <p className="mt-1 text-xs text-emerald-400">All channels active</p>
        </div>
        <div className="rounded-xl border border-sidebar-border bg-sidebar/50 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between text-muted-foreground text-xs font-semibold">
            <span>TOTAL BUDGET ALLOCATED</span>
            <DollarSign className="size-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">
            ${campaigns.reduce((acc, c) => acc + (c.budget || 0), 0).toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Across active campaigns</p>
        </div>
        <div className="rounded-xl border border-sidebar-border bg-sidebar/50 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between text-muted-foreground text-xs font-semibold">
            <span>INVITED CREATORS</span>
            <Users className="size-4 text-blue-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">24</p>
          <p className="mt-1 text-xs text-blue-400">83% acceptance rate</p>
        </div>
        <div className="rounded-xl border border-sidebar-border bg-sidebar/50 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between text-muted-foreground text-xs font-semibold">
            <span>AVG ROI ESTIMATE</span>
            <Target className="size-4 text-purple-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">4.2x</p>
          <p className="mt-1 text-xs text-purple-400">AI projection benchmark</p>
        </div>
      </div>

      {/* Create Campaign Modal/Drawer */}
      <AnimatePresence>
        {isCreating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-2xl rounded-2xl border border-sidebar-border bg-sidebar p-6 shadow-2xl my-8"
            >
              <div className="flex items-center justify-between pb-4 border-b border-sidebar-border">
                <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <Megaphone className="size-5 text-primary" /> Launch New Collaboration Campaign
                </h2>
                <Button variant="ghost" size="sm" onClick={() => setIsCreating(false)}>Cancel</Button>
              </div>

              <form onSubmit={handleCreateCampaign} className="space-y-4 pt-4">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Campaign Title *</label>
                  <Input
                    placeholder="e.g. Q4 AI Developer Productivity Suite Launch"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    className="mt-1"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase">Total Budget (USD) *</label>
                    <Input
                      type="number"
                      placeholder="15000"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      required
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase">Timeline</label>
                    <Input
                      placeholder="e.g. 30 Days (Oct 1 - Oct 30)"
                      value={timeline}
                      onChange={(e) => setTimeline(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Target Platforms</label>
                  <Input
                    placeholder="YouTube, LinkedIn, Instagram"
                    value={platforms}
                    onChange={(e) => setPlatforms(e.target.value)}
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Required Deliverables</label>
                  <Input
                    placeholder="1 Dedicated YouTube Video + 2 LinkedIn Carousel Posts"
                    value={deliverables}
                    onChange={(e) => setDeliverables(e.target.value)}
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Target Audience & Niche</label>
                  <Input
                    placeholder="Software Engineers, Tech Leads, Startup Founders (USA/EU)"
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Creator Requirements</label>
                  <Input
                    placeholder="Min 50K followers, verified tech/coding focus, >4% engagement rate"
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Campaign Description & Brief</label>
                  <textarea
                    rows={3}
                    placeholder="Provide a detailed brief on brand messaging, key talking points, and call to action..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                    className="mt-1 flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-sidebar-border">
                  <Button type="button" variant="outline" onClick={() => setIsCreating(false)}>
                    Close
                  </Button>
                  <Button type="submit" disabled={isSubmitting} className="gap-2 font-bold shadow-md shadow-primary/20">
                    {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                    Publish Campaign
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Campaigns Grid */}
      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      ) : campaigns.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-sidebar-border py-16 text-center">
          <Megaphone className="size-12 text-muted-foreground/40" />
          <h3 className="mt-4 text-base font-bold text-foreground">No Campaigns Active</h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Launch your first collaboration campaign to start inviting creators and tracking deliverables.
          </p>
          <Button onClick={() => setIsCreating(true)} className="mt-6 gap-2">
            <Plus className="size-4" /> Launch Campaign
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {campaigns.map((c) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="group relative flex flex-col justify-between rounded-2xl border border-sidebar-border bg-sidebar/50 p-6 backdrop-blur-md transition-all hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/20 uppercase">
                    <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {c.status}
                  </span>
                  <span className="text-lg font-extrabold text-foreground flex items-center gap-1">
                    <DollarSign className="size-4 text-emerald-400" />
                    {c.budget.toLocaleString()}
                  </span>
                </div>

                <h3 className="mt-3 text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                  {c.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                  {c.description}
                </p>

                <div className="mt-4 pt-4 border-t border-sidebar-border/60 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span className="flex items-center gap-1.5"><Calendar className="size-3.5 text-primary" /> Timeline:</span>
                    <span className="font-semibold text-foreground">{c.timeline}</span>
                  </div>
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span className="flex items-center gap-1.5"><CheckCircle2 className="size-3.5 text-emerald-400" /> Deliverables:</span>
                    <span className="font-medium text-foreground truncate max-w-[200px]">{c.deliverables}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-muted-foreground">Channels:</span>
                    {getPlatformIcons(c.required_platforms)}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between pt-4 border-t border-sidebar-border">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Users className="size-4 text-primary" />
                  <span><strong className="text-foreground">{c.invitations_count || 5} Creators</strong> Invited</span>
                </div>
                <Button variant="outline" size="sm" className="gap-1.5 text-xs font-semibold hover:bg-primary hover:text-primary-foreground">
                  Manage Roster & Invites
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
