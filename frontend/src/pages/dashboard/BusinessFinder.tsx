import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  MapPin,
  Filter,
  Download,
  CheckCircle2,
  Building2,
  Mail,
  Phone,
  Globe,
  ExternalLink,
  Sparkles,
  SlidersHorizontal,
  ChevronRight,
  X,
  Loader2,
  FileSpreadsheet,
  History,
  Clock,
  Trash2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { businessService } from '@/services/businessService'
import { searchService, type SearchJob } from '@/services/searchService'
import type { Business } from '@/types'
import { cn } from '@/lib/utils'

const INDUSTRIES = [
  'All Industries',
  'Marketing Agency',
  'Chair Manufacturer',
  'Restaurant',
  'SaaS Software',
  'Logistics & Supply Chain',
  'Financial Services'
]

export default function BusinessFinder() {
  const [keyword, setKeyword] = useState('')
  const [location, setLocation] = useState('')
  const [selectedIndustry, setSelectedIndustry] = useState('All Industries')
  const [minScore, setMinScore] = useState(0)
  
  const [leads, setLeads] = useState<Business[]>([])
  const [totalLeads, setTotalLeads] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isExporting, setIsExporting] = useState(false)
  
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([])
  const [activeLeadModal, setActiveLeadModal] = useState<Business | null>(null)
  const [activeJob, setActiveJob] = useState<SearchJob | null>(null)
  const [searchHistory, setSearchHistory] = useState<SearchJob[]>([])
  const [viewMode, setViewMode] = useState<'leads' | 'history'>('leads')

  const fetchLeads = async () => {
    setIsLoading(true)
    try {
      const res = await businessService.searchLeads({
        keyword: keyword || undefined,
        location: location || undefined,
        industry: selectedIndustry !== 'All Industries' ? selectedIndustry : undefined,
        min_score: minScore > 0 ? minScore : undefined,
      })
      setLeads(res.items || [])
      setTotalLeads(res.total || 0)
    } catch (err) {
      console.error('Failed to search leads', err)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchHistory = async () => {
    try {
      const res = await searchService.getSearchHistory(1, 20)
      setSearchHistory(res.items || [])
    } catch (err) {
      console.error('Failed to load search history', err)
    }
  }

  useEffect(() => {
    fetchLeads()
    fetchHistory()
  }, [selectedIndustry, minScore])

  useEffect(() => {
    if (!activeJob) return
    const isRunning = ['created', 'queued', 'discovering', 'processing'].includes(activeJob.status)
    if (!isRunning) return

    const interval = setInterval(async () => {
      try {
        const updated = await searchService.getSearchStatus(activeJob.id)
        setActiveJob(updated)
        if (updated.status === 'completed' || updated.status === 'failed' || updated.status === 'cancelled') {
          await fetchLeads()
          await fetchHistory()
        }
      } catch (e) {
        console.error('Polling error', e)
      }
    }, 1500)

    return () => clearInterval(interval)
  }, [activeJob])

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (keyword.trim() && location.trim()) {
      try {
        const job = await searchService.createSearchJob({
          keyword: keyword.trim(),
          location: location.trim(),
          search_type: 'business'
        })
        setActiveJob(job)
        setViewMode('leads')
      } catch (err) {
        console.error('Failed to start discovery job', err)
      }
    }
    fetchLeads()
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedLeadIds(leads.map((l) => l.id))
    } else {
      setSelectedLeadIds([])
    }
  }

  const handleSelectOne = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedLeadIds((prev) => [...prev, id])
    } else {
      setSelectedLeadIds((prev) => prev.filter((i) => i !== id))
    }
  }

  const handleExport = async (format: 'csv' | 'excel' | 'sheets') => {
    setIsExporting(true)
    try {
      const blob = await businessService.exportLeads({
        business_ids: selectedLeadIds.length > 0 ? selectedLeadIds : undefined,
        keyword: keyword || undefined,
        location: location || undefined,
        industry: selectedIndustry !== 'All Industries' ? selectedIndustry : undefined,
        min_score: minScore > 0 ? minScore : undefined,
        format,
      })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `LeadForge_Leads_${format.toUpperCase()}_${new Date().toISOString().slice(0, 10)}.csv`
      document.body.appendChild(a)
      a.click()
      a.remove()
    } catch (err) {
      console.error('Export error:', err)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header Block */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-foreground sm:text-3xl">Business Lead Finder</h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary border border-primary/20">
              <Sparkles className="h-3 w-3" /> AI Enriched
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Search 50M+ verified B2B companies, extract decision maker contacts, and export AI-scored leads directly to Excel/CSV.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleExport('csv')}
            disabled={isExporting || leads.length === 0}
            className="border-sidebar-border bg-sidebar hover:bg-muted/50"
          >
            {isExporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4 text-primary" />}
            Export CSV {selectedLeadIds.length > 0 && `(${selectedLeadIds.length})`}
          </Button>
          <Button
            size="sm"
            onClick={() => handleExport('excel')}
            disabled={isExporting || leads.length === 0}
            className="gradient-primary text-white shadow-lg shadow-primary/20"
          >
            <FileSpreadsheet className="mr-2 h-4 w-4" />
            Export Excel / Sheets
          </Button>
        </div>
      </div>

      {/* Search & Filter Glass Card */}
      <div className="glass-card rounded-2xl border border-sidebar-border p-5 shadow-xl">
        <form onSubmit={handleSearchSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            {/* Keyword Input */}
            <div className="relative md:col-span-5">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by keyword e.g., Marketing Agency, Chair Manufacturer..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="pl-10 bg-background/60 border-sidebar-border focus:border-primary"
              />
            </div>

            {/* Location Input */}
            <div className="relative md:col-span-4">
              <MapPin className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Location e.g., New York, Chicago, San Francisco..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="pl-10 bg-background/60 border-sidebar-border focus:border-primary"
              />
            </div>

            {/* Search Submit Button */}
            <div className="md:col-span-3 flex gap-2">
              <Button type="submit" className="w-full gradient-primary text-white font-medium">
                Search Leads
              </Button>
              {(keyword || location || selectedIndustry !== 'All Industries' || minScore > 0) && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setKeyword('')
                    setLocation('')
                    setSelectedIndustry('All Industries')
                    setMinScore(0)
                  }}
                  className="px-3 text-muted-foreground hover:text-foreground"
                >
                  Clear
                </Button>
              )}
            </div>
          </div>

          {/* Quick Filter Pills & Score Threshold */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-sidebar-border/50">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mr-1 flex items-center gap-1">
                <Filter className="h-3 w-3" /> Industry:
              </span>
              {INDUSTRIES.map((ind) => (
                <button
                  key={ind}
                  type="button"
                  onClick={() => setSelectedIndustry(ind)}
                  className={cn(
                    'rounded-full px-3 py-1 text-xs font-medium transition-all',
                    selectedIndustry === ind
                      ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20'
                      : 'bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  {ind}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <SlidersHorizontal className="h-3 w-3" /> Min Lead Score:
              </span>
              {[0, 60, 80].map((score) => (
                <button
                  key={score}
                  type="button"
                  onClick={() => setMinScore(score)}
                  className={cn(
                    'rounded-lg px-2.5 py-1 text-xs font-medium border transition-all',
                    minScore === score
                      ? 'border-primary bg-primary/10 text-primary font-bold'
                      : 'border-sidebar-border bg-background/40 text-muted-foreground hover:border-muted-foreground'
                  )}
                >
                  {score === 0 ? 'All (0+)' : score === 80 ? '🔥 Hot (80+)' : 'Warm (60+)'}
                </button>
              ))}
            </div>
          </div>
        </form>
      </div>

      {/* Active Search Job Progress Banner */}
      {activeJob && ['created', 'queued', 'discovering', 'processing'].includes(activeJob.status) && (
        <div className="glass-card mb-6 rounded-2xl border border-primary/30 bg-primary/5 p-5 shadow-lg">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-3">
            <div className="flex items-center gap-3">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <div>
                <h4 className="font-semibold text-foreground text-sm flex items-center gap-2">
                  Live Discovery Pipeline: <span className="text-primary uppercase tracking-wider text-xs">{activeJob.status}</span>
                </h4>
                <p className="text-xs text-muted-foreground">
                  Searching & enriching candidate websites for "{activeJob.keyword}" in {activeJob.location}...
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium text-foreground">
              <div>Websites Discovered: <span className="font-bold text-primary">{activeJob.total_websites}</span></div>
              <div>Processed: <span className="font-bold">{activeJob.processed_websites}</span></div>
              <div>Remaining: <span className="font-bold">{Math.max(0, activeJob.total_websites - activeJob.processed_websites)}</span></div>
              <div className="rounded-full bg-primary/20 px-2.5 py-0.5 text-primary font-bold">{activeJob.progress}%</div>
            </div>
          </div>
          <div className="w-full bg-secondary/50 rounded-full h-2 overflow-hidden">
            <div
              className="bg-primary h-full rounded-full transition-all duration-500"
              style={{ width: `${activeJob.progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Results Summary Bar */}
      <div className="flex items-center justify-between px-1 mb-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-secondary/50 p-1 border border-sidebar-border">
            <button
              onClick={() => setViewMode('leads')}
              className={cn(
                "px-3 py-1 text-xs font-semibold rounded-md transition-all",
                viewMode === 'leads' ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              Discovered Candidate Leads ({totalLeads})
            </button>
            <button
              onClick={() => {
                setViewMode('history')
                fetchHistory()
              }}
              className={cn(
                "px-3 py-1 text-xs font-semibold rounded-md transition-all flex items-center gap-1.5",
                viewMode === 'history' ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <History className="h-3.5 w-3.5" /> Search History ({searchHistory.length})
            </button>
          </div>
          {selectedLeadIds.length > 0 && viewMode === 'leads' && (
            <span className="rounded-full bg-primary/15 px-3 py-0.5 text-xs font-semibold text-primary">
              {selectedLeadIds.length} selected for export
            </span>
          )}
        </div>
      </div>

      {/* Leads Data Table or Search History Table */}
      <div className="glass-card overflow-hidden rounded-2xl border border-sidebar-border shadow-xl">
        {viewMode === 'history' ? (
          searchHistory.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center text-muted-foreground">
              <History className="h-12 w-12 text-muted-foreground/40 mb-3" />
              <h3 className="text-lg font-semibold text-foreground">No Search History Yet</h3>
              <p className="text-sm text-muted-foreground mt-1">Start your first candidate discovery search above to build your pipeline history.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-sidebar-border bg-muted/40 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="p-4">Keyword & Location</th>
                    <th className="p-4">Search Type</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Candidate Count</th>
                    <th className="p-4">Created Date</th>
                    <th className="p-4">Duration</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sidebar-border text-sm">
                  {searchHistory.map((job) => {
                    const durationMs = job.finished_at && job.started_at
                      ? new Date(job.finished_at).getTime() - new Date(job.started_at).getTime()
                      : null
                    return (
                      <tr key={job.id} className="hover:bg-muted/30 transition-colors">
                        <td className="p-4 font-semibold text-foreground">
                          {job.keyword} <span className="text-muted-foreground font-normal">in {job.location}</span>
                        </td>
                        <td className="p-4 capitalize text-muted-foreground">{job.search_type}</td>
                        <td className="p-4">
                          <span className={cn(
                            "rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider",
                            job.status === 'completed' ? "bg-emerald-500/15 text-emerald-500" :
                            job.status === 'failed' ? "bg-rose-500/15 text-rose-500" :
                            "bg-amber-500/15 text-amber-500"
                          )}>
                            {job.status}
                          </span>
                        </td>
                        <td className="p-4 font-bold text-foreground">{job.total_websites} websites</td>
                        <td className="p-4 text-muted-foreground text-xs">
                          {new Date(job.created_at).toLocaleString()}
                        </td>
                        <td className="p-4 text-muted-foreground text-xs flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {durationMs ? `${(durationMs / 1000).toFixed(1)}s` : '—'}
                        </td>
                        <td className="p-4 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={async () => {
                              await searchService.deleteSearchJob(job.id)
                              fetchHistory()
                            }}
                            className="hover:bg-destructive/10 hover:text-destructive text-muted-foreground"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
            <p className="text-sm font-medium">Scoring & enriching corporate leads...</p>
          </div>
        ) : leads.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Building2 className="h-12 w-12 text-muted-foreground/40 mb-3" />
            <h3 className="text-lg font-semibold text-foreground">No leads matched your exact criteria</h3>
            <p className="text-sm text-muted-foreground max-w-sm mt-1">
              Try adjusting your keyword search or clearing industry filters to explore more companies.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setKeyword('')
                setLocation('')
                setSelectedIndustry('All Industries')
                setMinScore(0)
              }}
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-sidebar-border bg-muted/40 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <th className="p-4 w-10">
                    <input
                      type="checkbox"
                      checked={selectedLeadIds.length === leads.length && leads.length > 0}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      className="rounded border-sidebar-border text-primary focus:ring-primary"
                    />
                  </th>
                  <th className="p-4">Company & Industry</th>
                  <th className="p-4">Decision Maker</th>
                  <th className="p-4">Contact Profile</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">AI Score</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sidebar-border">
                {leads.map((lead) => {
                  const isSelected = selectedLeadIds.includes(lead.id)
                  const scoreColor =
                    lead.lead_score >= 80
                      ? 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20'
                      : lead.lead_score >= 60
                        ? 'text-amber-500 bg-amber-500/10 border-amber-500/20'
                        : 'text-muted-foreground bg-muted border-sidebar-border'

                  return (
                    <tr
                      key={lead.id}
                      className={cn(
                        'hover:bg-muted/30 transition-colors',
                        isSelected && 'bg-primary/5 hover:bg-primary/10'
                      )}
                    >
                      <td className="p-4">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => handleSelectOne(lead.id, e.target.checked)}
                          className="rounded border-sidebar-border text-primary focus:ring-primary"
                        />
                      </td>

                      {/* Company Info */}
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 font-bold text-primary">
                            {lead.company_name.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-foreground">{lead.company_name}</span>
                              {lead.is_verified && (
                                <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                              )}
                            </div>
                            <span className="text-xs text-muted-foreground">{lead.industry}</span>
                          </div>
                        </div>
                      </td>

                      {/* Decision Maker */}
                      <td className="p-4">
                        {lead.founder_name ? (
                          <div>
                            <div className="font-medium text-foreground text-sm">{lead.founder_name}</div>
                            <div className="text-xs text-muted-foreground">{lead.founder_role || 'Decision Maker'}</div>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground italic">Undisclosed</span>
                        )}
                      </td>

                      {/* Contact Profile */}
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          {lead.public_email && (
                            <a
                              href={`mailto:${lead.public_email}`}
                              title={lead.public_email}
                              className="rounded-lg bg-secondary p-1.5 text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                            >
                              <Mail className="h-4 w-4" />
                            </a>
                          )}
                          {lead.public_phone && (
                            <a
                              href={`tel:${lead.public_phone}`}
                              title={lead.public_phone}
                              className="rounded-lg bg-secondary p-1.5 text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                            >
                              <Phone className="h-4 w-4" />
                            </a>
                          )}
                          {lead.website && (
                            <a
                              href={lead.website}
                              target="_blank"
                              rel="noreferrer"
                              title={lead.website}
                              className="rounded-lg bg-secondary p-1.5 text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                            >
                              <Globe className="h-4 w-4" />
                            </a>
                          )}
                        </div>
                      </td>

                      {/* Location */}
                      <td className="p-4">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-muted-foreground/70" />
                          <span>
                            {lead.city || 'Global'}
                            {lead.state ? `, ${lead.state}` : ''}
                          </span>
                        </div>
                      </td>

                      {/* Lead Score Badge */}
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold border', scoreColor)}>
                            <Sparkles className="h-3 w-3" /> {lead.lead_score}/100
                          </span>
                        </div>
                      </td>

                      {/* Action Button */}
                      <td className="p-4 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setActiveLeadModal(lead)}
                          className="hover:bg-primary/10 hover:text-primary text-xs font-medium"
                        >
                          Details <ChevronRight className="ml-1 h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* AI Lead Breakdown Modal / Drawer */}
      <AnimatePresence>
        {activeLeadModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveLeadModal(null)}
              className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 z-50 h-full w-full max-w-md border-l border-sidebar-border bg-sidebar p-6 shadow-2xl overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-sidebar-border pb-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary font-bold text-lg">
                    {activeLeadModal.company_name[0]}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-foreground">{activeLeadModal.company_name}</h3>
                    <p className="text-xs text-muted-foreground">{activeLeadModal.industry} • {activeLeadModal.city}</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setActiveLeadModal(null)}>
                  <X className="h-5 w-5 text-muted-foreground hover:text-foreground" />
                </Button>
              </div>

              <div className="space-y-6 mt-6">
                {/* AI Score Box */}
                <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-primary flex items-center gap-1">
                        <Sparkles className="h-3.5 w-3.5" /> AI Lead Readiness Score
                      </span>
                      <p className="text-2xl font-extrabold text-foreground mt-1">{activeLeadModal.lead_score} / 100</p>
                    </div>
                    <div className="text-right text-xs text-muted-foreground">
                      High Conversion Intent
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 border-t border-primary/10 pt-3">
                    <p className="text-xs font-semibold text-muted-foreground">Scoring Criteria Met:</p>
                    {activeLeadModal.score_breakdown?.map((reason, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-foreground">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                        <span>{reason}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Decision Maker Details */}
                <div className="space-y-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Key Decision Maker</h4>
                  <div className="rounded-xl border border-sidebar-border bg-muted/30 p-3.5 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-sm text-foreground">{activeLeadModal.founder_name || 'Public Executive Team'}</p>
                      <p className="text-xs text-muted-foreground">{activeLeadModal.founder_role || 'Senior Leadership'}</p>
                    </div>
                    {activeLeadModal.public_email && (
                      <a href={`mailto:${activeLeadModal.public_email}`}>
                        <Button size="sm" variant="outline" className="text-xs">
                          <Mail className="h-3 w-3 mr-1" /> Email
                        </Button>
                      </a>
                    )}
                  </div>
                </div>

                {/* Company Metadata */}
                <div className="space-y-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Company Firmographics</h4>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl border border-sidebar-border bg-muted/20 p-3">
                      <span className="text-muted-foreground block">Estimated Revenue</span>
                      <span className="font-semibold text-foreground text-sm mt-0.5 block">{activeLeadModal.estimated_revenue || '$2M - $5M'}</span>
                    </div>
                    <div className="rounded-xl border border-sidebar-border bg-muted/20 p-3">
                      <span className="text-muted-foreground block">Company Size</span>
                      <span className="font-semibold text-foreground text-sm mt-0.5 block">{activeLeadModal.employee_count || '25-50'} Employees</span>
                    </div>
                  </div>
                </div>

                {/* Description */}
                {activeLeadModal.description && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Overview</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed rounded-xl border border-sidebar-border p-3.5 bg-muted/10">
                      {activeLeadModal.description}
                    </p>
                  </div>
                )}

                {/* Footer Action */}
                <div className="pt-4 border-t border-sidebar-border flex gap-3">
                  <Button
                    className="w-full gradient-primary text-white"
                    onClick={() => {
                      handleSelectOne(activeLeadModal.id, true)
                      setActiveLeadModal(null)
                    }}
                  >
                    Select for Export
                  </Button>
                  {activeLeadModal.website && (
                    <a href={activeLeadModal.website} target="_blank" rel="noreferrer" className="w-full">
                      <Button variant="outline" className="w-full">
                        Visit Website <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                      </Button>
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
