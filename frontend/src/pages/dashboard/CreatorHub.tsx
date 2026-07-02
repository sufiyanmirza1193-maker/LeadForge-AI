import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Users,
  CheckCircle2,
  Sparkles,
  TrendingUp,
  Send,
  ExternalLink,
  ChevronRight,
  X,
  Loader2,
  Globe,
  MapPin,
  Video,
  DollarSign,
  Briefcase
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { creatorService } from '@/services/creatorService'
import type { Creator } from '@/types'
import { cn } from '@/lib/utils'

const PLATFORMS = ['All Platforms', 'YouTube', 'LinkedIn', 'Instagram', 'TikTok']
const NICHES = ['All Niches', 'Tech & Gadgets', 'SaaS & AI', 'B2B Marketing', 'Lifestyle & Setup']

export default function CreatorHub() {
  const [keyword, setKeyword] = useState('')
  const [selectedPlatform, setSelectedPlatform] = useState('All Platforms')
  const [selectedNiche, setSelectedNiche] = useState('All Niches')
  const [minFollowers, setMinFollowers] = useState<number | undefined>(undefined)
  const [minEngagement, setMinEngagement] = useState<number | undefined>(undefined)
  const [verifiedOnly, setVerifiedOnly] = useState(false)
  
  const [creators, setCreators] = useState<Creator[]>([])
  const [totalCreators, setTotalCreators] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  
  // Modal states
  const [selectedCreatorForDetails, setSelectedCreatorForDetails] = useState<Creator | null>(null)
  const [pitchCreator, setPitchCreator] = useState<Creator | null>(null)
  
  // Pitch Form state
  const [campaignTitle, setCampaignTitle] = useState('')
  const [deliverableType, setDeliverableType] = useState('')
  const [proposedBudget, setProposedBudget] = useState('')
  const [deadline, setDeadline] = useState('')
  const [pitchMessage, setPitchMessage] = useState('')
  const [isSubmittingPitch, setIsSubmittingPitch] = useState(false)
  const [pitchSuccess, setPitchSuccess] = useState(false)

  const fetchCreators = async () => {
    setIsLoading(true)
    try {
      const res = await creatorService.searchCreators({
        keyword: keyword || undefined,
        platform: selectedPlatform !== 'All Platforms' ? selectedPlatform : undefined,
        niche: selectedNiche !== 'All Niches' ? selectedNiche : undefined,
        min_followers: minFollowers,
        min_engagement: minEngagement,
        verified_only: verifiedOnly ? true : undefined,
      })
      setCreators(res.items || [])
      setTotalCreators(res.total || 0)
    } catch (err) {
      console.error('Failed to search creators', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchCreators()
  }, [selectedPlatform, selectedNiche, minFollowers, minEngagement, verifiedOnly])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    fetchCreators()
  }

  const handleOpenPitchModal = (creator: Creator, defaultDeliverable?: string, defaultPrice?: string) => {
    setPitchCreator(creator)
    setDeliverableType(defaultDeliverable || creator.rate_card?.[0]?.deliverable || 'Dedicated Sponsorship Integration')
    setProposedBudget(defaultPrice || creator.rate_card?.[0]?.price || '$2,500')
    setCampaignTitle('Q3 B2B Brand Collaboration Campaign')
    setPitchSuccess(false)
  }

  const handleSubmitPitch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pitchCreator) return

    setIsSubmittingPitch(true)
    try {
      await creatorService.submitCollaborationPitch({
        creator_id: pitchCreator.id,
        campaign_title: campaignTitle,
        deliverable_type: deliverableType,
        proposed_budget: proposedBudget || undefined,
        deadline: deadline || undefined,
        pitch_message: pitchMessage || undefined,
      })
      setPitchSuccess(true)
    } catch (err) {
      console.error('Failed to submit pitch:', err)
    } finally {
      setIsSubmittingPitch(false)
    }
  }

  const formatFollowers = (count: number) => {
    if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`
    if (count >= 1_000) return `${Math.round(count / 1_000)}K`
    return count.toString()
  }

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'youtube':
        return <Video className="h-4 w-4 text-red-500" />
      case 'linkedin':
        return <Briefcase className="h-4 w-4 text-blue-500" />
      case 'instagram':
        return <Globe className="h-4 w-4 text-pink-500" />
      default:
        return <Video className="h-4 w-4 text-primary" />
    }
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header Block */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-foreground sm:text-3xl">Creator & Influencer Hub</h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-pink-500/10 px-2.5 py-0.5 text-xs font-medium text-pink-400 border border-pink-500/20">
              <Sparkles className="h-3.5 w-3.5" /> B2B Tech Voices
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Connect with verified B2B thought leaders, inspect audience demographics, evaluate rate cards, and pitch campaign sponsorships.
          </p>
        </div>
      </div>

      {/* Search & Filter Glass Card */}
      <div className="glass-card rounded-2xl border border-sidebar-border p-5 shadow-xl">
        <form onSubmit={handleSearchSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            {/* Keyword Input */}
            <div className="relative md:col-span-9">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search creator handle, bio, or keywords e.g., @alextech, SaaS growth, DevTools..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="pl-10 bg-background/60 border-sidebar-border focus:border-primary"
              />
            </div>

            {/* Search Submit Button */}
            <div className="md:col-span-3 flex gap-2">
              <Button type="submit" className="w-full gradient-primary text-white font-medium">
                Find Creators
              </Button>
              {(keyword || selectedPlatform !== 'All Platforms' || selectedNiche !== 'All Niches' || minFollowers || minEngagement || verifiedOnly) && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setKeyword('')
                    setSelectedPlatform('All Platforms')
                    setSelectedNiche('All Niches')
                    setMinFollowers(undefined)
                    setMinEngagement(undefined)
                    setVerifiedOnly(false)
                  }}
                  className="px-3 text-muted-foreground hover:text-foreground"
                >
                  Clear
                </Button>
              )}
            </div>
          </div>

          {/* Platform Tabs & Niche Pills */}
          <div className="space-y-3 pt-3 border-t border-sidebar-border/50">
            {/* Platforms */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mr-1">
                Platform:
              </span>
              {PLATFORMS.map((plat) => (
                <button
                  key={plat}
                  type="button"
                  onClick={() => setSelectedPlatform(plat)}
                  className={cn(
                    'rounded-full px-3 py-1 text-xs font-medium transition-all flex items-center gap-1.5',
                    selectedPlatform === plat
                      ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20'
                      : 'bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  {plat !== 'All Platforms' && getPlatformIcon(plat)}
                  {plat}
                </button>
              ))}
            </div>

            {/* Niches & Metrics */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mr-1">
                  Niche:
                </span>
                {NICHES.map((niche) => (
                  <button
                    key={niche}
                    type="button"
                    onClick={() => setSelectedNiche(niche)}
                    className={cn(
                      'rounded-lg px-2.5 py-1 text-xs font-medium transition-all border',
                      selectedNiche === niche
                        ? 'border-primary bg-primary/10 text-primary font-bold'
                        : 'border-sidebar-border bg-background/40 text-muted-foreground hover:border-muted-foreground'
                    )}
                  >
                    {niche}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Followers:</span>
                  {[undefined, 100000, 300000].map((f) => (
                    <button
                      key={f ?? 'all'}
                      type="button"
                      onClick={() => setMinFollowers(f)}
                      className={cn(
                        'rounded px-2 py-0.5 text-[11px] font-medium border transition-all',
                        minFollowers === f
                          ? 'border-primary bg-primary/10 text-primary font-bold'
                          : 'border-sidebar-border bg-background/40 text-muted-foreground'
                      )}
                    >
                      {f === undefined ? 'Any' : `${formatFollowers(f)}+`}
                    </button>
                  ))}
                </div>

                <label className="flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={verifiedOnly}
                    onChange={(e) => setVerifiedOnly(e.target.checked)}
                    className="rounded border-sidebar-border text-primary focus:ring-primary"
                  />
                  Verified
                </label>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Results Summary */}
      <div className="flex items-center justify-between px-1">
        <p className="text-sm font-medium text-muted-foreground">
          Showing <span className="font-bold text-foreground">{totalCreators}</span> verified creators
        </p>
      </div>

      {/* Creator Grid */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
          <p className="text-sm font-medium">Curating creator analytics & rate cards...</p>
        </div>
      ) : creators.length === 0 ? (
        <div className="glass-card rounded-2xl border border-sidebar-border p-16 text-center">
          <Users className="h-12 w-12 text-muted-foreground/40 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-foreground">No creators matched your filters</h3>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto mt-1">
            Try switching platforms or clearing specific follower filters.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => {
              setKeyword('')
              setSelectedPlatform('All Platforms')
              setSelectedNiche('All Niches')
              setMinFollowers(undefined)
            }}
          >
            Reset Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {creators.map((creator) => (
            <motion.div
              key={creator.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card flex flex-col justify-between rounded-2xl border border-sidebar-border p-6 shadow-xl transition-all hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/5"
            >
              <div>
                {/* Profile Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="relative">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/25 via-primary/10 to-transparent border border-primary/40 text-primary font-bold text-xl shadow-inner">
                        {creator.display_name[0]}
                      </div>
                      <div className="absolute -bottom-1 -right-1 rounded-full bg-background p-1 border border-sidebar-border shadow">
                        {getPlatformIcon(creator.platform)}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-bold text-foreground text-base leading-tight">
                          {creator.display_name}
                        </h3>
                        {creator.is_verified && (
                          <span title="Verified Creator">
                            <CheckCircle2 className="h-4 w-4 text-blue-400 shrink-0" />
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-primary font-medium mt-0.5">{creator.handle}</p>
                      <p className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1.5">
                        <MapPin className="h-3 w-3 text-muted-foreground" />
                        {creator.location} • <span className="text-foreground font-semibold">{creator.niche}</span>
                      </p>
                    </div>
                  </div>

                  <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary border border-primary/20">
                    {creator.platform}
                  </span>
                </div>

                {/* Key Metrics Pill Bar */}
                <div className="mt-5 grid grid-cols-3 gap-2.5">
                  <div className="rounded-xl bg-muted/30 border border-sidebar-border/60 p-2.5 text-center">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block">Audience</span>
                    <span className="text-sm font-extrabold text-foreground">{formatFollowers(creator.follower_count)}</span>
                  </div>

                  <div className="rounded-xl bg-muted/30 border border-sidebar-border/60 p-2.5 text-center">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block">Engagement</span>
                    <span className="text-sm font-extrabold text-emerald-400 flex items-center justify-center gap-0.5">
                      <TrendingUp className="h-3.5 w-3.5" /> {creator.engagement_rate}%
                    </span>
                  </div>

                  <div className="rounded-xl bg-muted/30 border border-sidebar-border/60 p-2.5 text-center">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block">Campaigns</span>
                    <span className="text-sm font-bold text-foreground">{creator.completed_campaigns}</span>
                  </div>
                </div>

                {/* Bio Snippet */}
                {creator.bio && (
                  <p className="mt-4 text-xs text-muted-foreground leading-relaxed line-clamp-2">
                    {creator.bio}
                  </p>
                )}

                {/* Rate Card Starting Price Callout */}
                {creator.rate_card && creator.rate_card.length > 0 && (
                  <div className="mt-4 rounded-xl bg-background/50 border border-sidebar-border/50 p-3 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-muted-foreground block text-[11px]">Featured Sponsorship Deliverable</span>
                      <span className="font-semibold text-foreground truncate max-w-[200px] block mt-0.5">
                        {creator.rate_card[0].deliverable}
                      </span>
                    </div>
                    <span className="font-extrabold text-primary text-sm shrink-0">
                      {creator.rate_card[0].price}
                    </span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-6 pt-4 border-t border-sidebar-border flex gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full text-xs"
                  onClick={() => setSelectedCreatorForDetails(creator)}
                >
                  Audience & Rate Card
                </Button>
                <Button
                  size="sm"
                  className="w-full gradient-primary text-white text-xs font-semibold shadow-md shadow-primary/20"
                  onClick={() => handleOpenPitchModal(creator)}
                >
                  <Send className="mr-1.5 h-3.5 w-3.5" /> Pitch Campaign
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Audience Demographics & Rate Card Drawer */}
      <AnimatePresence>
        {selectedCreatorForDetails && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCreatorForDetails(null)}
              className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 z-50 h-full w-full max-w-lg border-l border-sidebar-border bg-sidebar p-6 shadow-2xl overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-sidebar-border pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary font-bold text-lg">
                    {selectedCreatorForDetails.display_name[0]}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-foreground leading-tight">{selectedCreatorForDetails.display_name}</h3>
                    <p className="text-xs text-primary font-medium">{selectedCreatorForDetails.handle} • {selectedCreatorForDetails.platform}</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setSelectedCreatorForDetails(null)}>
                  <X className="h-5 w-5 text-muted-foreground hover:text-foreground" />
                </Button>
              </div>

              <div className="space-y-6 mt-6">
                {/* Audience Demographics Box */}
                {selectedCreatorForDetails.audience_demographics && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-primary" /> Audience Demographics & Breakdown
                    </h4>
                    <div className="rounded-xl border border-sidebar-border bg-muted/20 p-4 space-y-3 text-xs">
                      <div>
                        <span className="text-muted-foreground block text-[11px]">Top Geographic Regions</span>
                        <div className="flex flex-wrap gap-1.5 mt-1">
                          {selectedCreatorForDetails.audience_demographics.top_regions?.map((reg, idx) => (
                            <span key={idx} className="rounded-md bg-background px-2 py-1 font-semibold text-foreground border border-sidebar-border/60">
                              {reg}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 pt-2 border-t border-sidebar-border/40">
                        <div>
                          <span className="text-muted-foreground block text-[11px]">Primary Age Split</span>
                          <span className="font-bold text-foreground block mt-0.5">{selectedCreatorForDetails.audience_demographics.age_split}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground block text-[11px]">Audience Profile</span>
                          <span className="font-bold text-foreground block mt-0.5">{selectedCreatorForDetails.audience_demographics.audience_type}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Complete Transparent Rate Card */}
                {selectedCreatorForDetails.rate_card && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                      <DollarSign className="h-3.5 w-3.5 text-emerald-400" /> Transparent Rate Card & Packages
                    </h4>
                    <div className="space-y-2">
                      {selectedCreatorForDetails.rate_card.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between rounded-xl border border-sidebar-border bg-background/50 p-3.5 text-xs"
                        >
                          <div>
                            <span className="font-semibold text-foreground block text-sm">{item.deliverable}</span>
                            <span className="text-muted-foreground text-[11px] mt-0.5 block">Includes dedicated CTA link & usage rights</span>
                          </div>
                          <div className="text-right">
                            <span className="font-extrabold text-primary text-sm block">{item.price}</span>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 px-2 text-[11px] text-primary hover:bg-primary/10 mt-1"
                              onClick={() => {
                                const c = selectedCreatorForDetails
                                setSelectedCreatorForDetails(null)
                                handleOpenPitchModal(c, item.deliverable, item.price)
                              }}
                            >
                              Pitch This <ChevronRight className="ml-1 h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bio */}
                {selectedCreatorForDetails.bio && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Creator Overview</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed rounded-xl border border-sidebar-border p-3.5 bg-muted/10">
                      {selectedCreatorForDetails.bio}
                    </p>
                  </div>
                )}

                {/* Drawer Footer */}
                <div className="pt-4 border-t border-sidebar-border flex gap-3">
                  <Button
                    className="w-full gradient-primary text-white font-semibold"
                    onClick={() => {
                      const c = selectedCreatorForDetails
                      setSelectedCreatorForDetails(null)
                      handleOpenPitchModal(c)
                    }}
                  >
                    Pitch Campaign Offer
                  </Button>
                  {selectedCreatorForDetails.profile_url && (
                    <a href={selectedCreatorForDetails.profile_url} target="_blank" rel="noreferrer" className="w-full">
                      <Button variant="outline" className="w-full">
                        Visit Profile <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                      </Button>
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Brand Collaboration Pitch Modal */}
      <AnimatePresence>
        {pitchCreator && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isSubmittingPitch && setPitchCreator(null)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                onClick={(e) => e.stopPropagation()}
                className="glass-card w-full max-w-lg rounded-2xl border border-sidebar-border bg-sidebar p-6 shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-sidebar-border pb-4">
                  <div>
                    <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                      <Send className="h-4 w-4 text-primary" /> Pitch Brand Collaboration
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Direct campaign proposal to <span className="font-semibold text-foreground">{pitchCreator.display_name} ({pitchCreator.handle})</span>
                    </p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => setPitchCreator(null)} disabled={isSubmittingPitch}>
                    <X className="h-5 w-5 text-muted-foreground" />
                  </Button>
                </div>

                {pitchSuccess ? (
                  <div className="py-10 text-center space-y-4">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      <CheckCircle2 className="h-8 w-8" />
                    </div>
                    <h4 className="text-xl font-bold text-foreground">Campaign Offer Dispatched!</h4>
                    <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
                      Your collaboration pitch for <span className="font-bold text-foreground">{campaignTitle}</span> has been routed directly to <span className="font-bold text-foreground">{pitchCreator.email}</span>. Creator response time is typically under 48 hours.
                    </p>
                    <div className="pt-4">
                      <Button
                        className="gradient-primary text-white font-medium px-8"
                        onClick={() => setPitchCreator(null)}
                      >
                        Done
                      </Button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitPitch} className="mt-5 space-y-4 text-left">
                    {/* Campaign Title */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-foreground">Campaign Title *</label>
                      <Input
                        required
                        value={campaignTitle}
                        onChange={(e) => setCampaignTitle(e.target.value)}
                        placeholder="e.g. Q3 Enterprise AI Workflow Integration"
                        className="bg-background/60 border-sidebar-border"
                      />
                    </div>

                    {/* Deliverable Type */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-foreground">Requested Deliverable *</label>
                      <Input
                        required
                        value={deliverableType}
                        onChange={(e) => setDeliverableType(e.target.value)}
                        placeholder="e.g. Dedicated 10-Min YouTube Integration"
                        className="bg-background/60 border-sidebar-border"
                      />
                    </div>

                    {/* Budget & Deadline */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-foreground">Proposed Budget</label>
                        <Input
                          placeholder="e.g. $3,500"
                          value={proposedBudget}
                          onChange={(e) => setProposedBudget(e.target.value)}
                          className="bg-background/60 border-sidebar-border font-bold text-primary"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-foreground">Target Launch Date</label>
                        <Input
                          placeholder="e.g. Aug 15, 2026"
                          value={deadline}
                          onChange={(e) => setDeadline(e.target.value)}
                          className="bg-background/60 border-sidebar-border"
                        />
                      </div>
                    </div>

                    {/* Pitch Message */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-foreground">Creative Brief & Pitch Message</label>
                      <textarea
                        rows={3}
                        placeholder="Introduce your brand product, target CTA link, key talking points, or product gifting details..."
                        value={pitchMessage}
                        onChange={(e) => setPitchMessage(e.target.value)}
                        className="w-full rounded-md border border-sidebar-border bg-background/60 px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                      />
                    </div>

                    {/* Submit Actions */}
                    <div className="pt-4 border-t border-sidebar-border flex items-center justify-end gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setPitchCreator(null)}
                        disabled={isSubmittingPitch}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={isSubmittingPitch}
                        className="gradient-primary text-white font-semibold px-6 shadow-lg shadow-primary/20"
                      >
                        {isSubmittingPitch ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-1.5 h-3.5 w-3.5" />}
                        Submit Pitch
                      </Button>
                    </div>
                  </form>
                )}
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
