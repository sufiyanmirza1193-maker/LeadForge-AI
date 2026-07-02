import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  TrendingUp,
  DollarSign,
  Users,
  Briefcase,
  Sparkles,
  Download,
  RefreshCw,
  BarChart3,
  PieChart,
  Target,
  ArrowUpRight,
  Loader2,
  Zap,
  Globe
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  analyticsService,
  type KPISummary,
  type PipelineCharts,
  type AIMarketInsight,
} from '@/services/analyticsService'
import { cn } from '@/lib/utils'

export default function Analytics() {
  const [summary, setSummary] = useState<KPISummary | null>(null)
  const [charts, setCharts] = useState<PipelineCharts | null>(null)
  const [insights, setInsights] = useState<AIMarketInsight[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const [sumRes, chartRes, insRes] = await Promise.all([
        analyticsService.getSummary(),
        analyticsService.getCharts(),
        analyticsService.getInsights(),
      ])
      setSummary(sumRes)
      setCharts(chartRes)
      setInsights(insRes)
    } catch (err) {
      console.error('Failed to load executive analytics', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleRefreshInsights = async () => {
    setIsRefreshing(true)
    try {
      const fresh = await analyticsService.getInsights()
      setInsights(fresh)
    } catch (err) {
      console.error('Refresh failed', err)
    } finally {
      setIsRefreshing(false)
    }
  }

  const handleExportReport = () => {
    if (!summary || !charts) return
    const data = {
      generated_at: new Date().toISOString(),
      platform: 'LeadForge AI Growth Intelligence Report',
      kpis: summary,
      module_share: charts.module_breakdown,
      funnel: charts.conversion_funnel,
      insights: insights,
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `LeadForge_Executive_Analytics_${new Date().toISOString().slice(0, 10)}.json`
    a.click()
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-muted-foreground">
        <Loader2 className="h-10 w-10 animate-spin text-primary mb-3" />
        <p className="text-sm font-medium">Aggregating executive growth metrics & AI market intelligence...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Header Block */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-foreground sm:text-3xl">Executive Growth Analytics</h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-semibold text-primary border border-primary/20">
              <Sparkles className="h-3.5 w-3.5" /> AI Deal Intelligence
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Live multi-module growth telemetry, pipeline valuations, conversion funnels, and AI market briefings.
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefreshInsights}
            disabled={isRefreshing}
            className="text-xs"
          >
            <RefreshCw className={cn('mr-1.5 h-3.5 w-3.5', isRefreshing && 'animate-spin')} /> Refresh Briefings
          </Button>
          <Button
            size="sm"
            onClick={handleExportReport}
            className="gradient-primary text-white text-xs font-semibold shadow-md shadow-primary/20"
          >
            <Download className="mr-1.5 h-3.5 w-3.5" /> Export Executive Report
          </Button>
        </div>
      </div>

      {/* KPI Hero Grid */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* KPI 1 */}
          <div className="glass-card rounded-2xl border border-sidebar-border p-5 shadow-xl relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Total Pipeline Value</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <DollarSign className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-foreground">{summary.total_pipeline_value}</p>
            <p className="mt-1 text-xs font-semibold text-emerald-400 flex items-center gap-1">
              <ArrowUpRight className="h-3.5 w-3.5" /> {summary.pipeline_value_change}
            </p>
          </div>

          {/* KPI 2 */}
          <div className="glass-card rounded-2xl border border-sidebar-border p-5 shadow-xl relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">B2B Leads Harvested</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
                <Users className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-foreground">{summary.verified_leads_harvested.toLocaleString()}</p>
            <p className="mt-1 text-xs font-semibold text-emerald-400 flex items-center gap-1">
              <ArrowUpRight className="h-3.5 w-3.5" /> {summary.leads_change}
            </p>
          </div>

          {/* KPI 3 */}
          <div className="glass-card rounded-2xl border border-sidebar-border p-5 shadow-xl relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Active RFQ Threads</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                <Briefcase className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-foreground">{summary.active_rfq_negotiations}</p>
            <p className="mt-1 text-xs font-semibold text-amber-400 flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5" /> {summary.rfq_change}
            </p>
          </div>

          {/* KPI 4 */}
          <div className="glass-card rounded-2xl border border-sidebar-border p-5 shadow-xl relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Creator Campaign ROI</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-pink-500/15 text-pink-400">
                <Zap className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-foreground">{summary.creator_campaign_roi}</p>
            <p className="mt-1 text-xs font-semibold text-pink-400 flex items-center gap-1">
              <ArrowUpRight className="h-3.5 w-3.5" /> {summary.roi_change}
            </p>
          </div>
        </div>
      )}

      {/* Visual Charts & Conversion Funnel Grid */}
      {charts && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Chart: Monthly Lead Progression */}
          <div className="glass-card lg:col-span-7 rounded-2xl border border-sidebar-border p-6 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-sidebar-border pb-4">
                <div>
                  <h3 className="font-bold text-foreground text-base flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-primary" /> Monthly Growth & Pipeline Volume
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Monthly progression of verified B2B leads harvested and negotiated deal volume ($K).
                  </p>
                </div>
              </div>

              {/* Custom Bar Chart Representation */}
              <div className="mt-6 space-y-4">
                {charts.monthly_progression.map((pt) => {
                  const maxLeads = 1800
                  const widthPct = Math.round((pt.leads_generated / maxLeads) * 100)

                  return (
                    <div key={pt.month} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="w-10 text-foreground">{pt.month}</span>
                        <div className="flex items-center gap-4 text-[11px]">
                          <span className="text-muted-foreground">
                            Leads: <strong className="text-foreground">{pt.leads_generated}</strong>
                          </span>
                          <span className="text-primary font-bold">
                            Vol: ${pt.deal_volume}K
                          </span>
                        </div>
                      </div>
                      <div className="h-3.5 w-full rounded-full bg-muted/40 overflow-hidden border border-sidebar-border/40">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${widthPct}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut' }}
                          className="h-full rounded-full gradient-primary"
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-sidebar-border/60 flex items-center justify-between text-xs text-muted-foreground">
              <span>Timeframe: Jan 2026 — Jul 2026</span>
              <span className="text-emerald-400 font-bold">● Consistent MoM Velocity Growth</span>
            </div>
          </div>

          {/* Right Card: Module Share & Conversion Funnel */}
          <div className="glass-card lg:col-span-5 rounded-2xl border border-sidebar-border p-6 shadow-xl space-y-6">
            <div>
              <h3 className="font-bold text-foreground text-base flex items-center gap-2 border-b border-sidebar-border pb-3">
                <PieChart className="h-4 w-4 text-primary" /> Module Activity Breakdown
              </h3>

              <div className="mt-4 space-y-3">
                {charts.module_breakdown.map((item) => (
                  <div key={item.module} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-foreground">{item.module}</span>
                      <span className="text-primary font-bold">{item.activity_percentage}% ({item.active_items})</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-muted/40 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${item.activity_percentage}%`, backgroundColor: item.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-sidebar-border">
              <h4 className="font-bold text-foreground text-xs uppercase tracking-wider flex items-center gap-1.5 mb-3">
                <Target className="h-3.5 w-3.5 text-emerald-400" /> Deal Stage Conversion Funnel
              </h4>

              <div className="space-y-2">
                {charts.conversion_funnel.map((fn, idx) => (
                  <div
                    key={fn.stage}
                    className="flex items-center justify-between rounded-xl bg-muted/20 border border-sidebar-border/60 p-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/15 text-primary text-[10px] font-bold">
                        {idx + 1}
                      </span>
                      <span className="font-semibold text-foreground">{fn.stage}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-foreground">{fn.count.toLocaleString()}</span>
                      <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-extrabold text-primary">
                        {fn.conversion_rate}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Market Intelligence Briefings Feed */}
      <div className="glass-card rounded-2xl border border-sidebar-border p-6 shadow-xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-sidebar-border pb-4 gap-2">
          <div>
            <h3 className="font-bold text-foreground text-lg flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" /> AI Market Intelligence & Live Industry Briefings
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Autonomous AI agent scanning live B2B wholesale price indices, manufacturer lead times, and influencer engagement trends.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/20">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" /> Live Telemetry
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {insights.map((ins) => (
            <motion.div
              key={ins.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-sidebar-border bg-background/50 p-5 flex flex-col justify-between transition-all hover:border-primary/40 shadow-lg"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                    {ins.category}
                  </span>
                  <span className="text-[10px] text-muted-foreground">{ins.timestamp}</span>
                </div>

                <h4 className="font-bold text-foreground text-sm leading-snug mt-2">
                  {ins.title}
                </h4>

                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                  {ins.summary}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-sidebar-border/50 flex items-center justify-between text-[11px]">
                <span className="font-bold text-emerald-400 flex items-center gap-1">
                  <Globe className="h-3 w-3" /> {ins.impact_level}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
