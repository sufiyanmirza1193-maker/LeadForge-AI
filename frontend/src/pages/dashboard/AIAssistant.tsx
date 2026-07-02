import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles,
  Bot,
  Cpu,
  Zap,
  Terminal,
  CheckCircle2,
  Clock,
  Loader2,
  Building2,
  PackageSearch,
  Users,
  PenTool
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { aiService, type AILog, type AgentExecuteParams } from '@/services/aiService'
import { cn } from '@/lib/utils'

export default function AIAssistant() {
  const [logs, setLogs] = useState<AILog[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isExecuting, setIsExecuting] = useState(false)
  const [activeTab, setActiveTab] = useState<'agents' | 'history'>('agents')

  // Agent Dispatch state
  const [selectedAgent, setSelectedAgent] = useState<AgentExecuteParams['agent_type']>('lead_finder')
  const [prompt, setPrompt] = useState('')
  const [targetIndustry, setTargetIndustry] = useState('Enterprise SaaS')
  const [latestOutput, setLatestOutput] = useState<AILog | null>(null)

  const fetchLogs = async () => {
    setIsLoading(true)
    try {
      const list = await aiService.getLogs()
      setLogs(list)
    } catch (err) {
      console.error('Failed to load AI logs', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchLogs()
  }, [])

  const handleExecuteAgent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!prompt) return

    setIsExecuting(true)
    setLatestOutput(null)
    try {
      const res = await aiService.executeAgent({
        agent_type: selectedAgent,
        prompt,
        target_industry: targetIndustry
      })
      setLatestOutput(res)
      await fetchLogs()
    } catch (err) {
      console.error('Failed to execute AI agent', err)
    } finally {
      setIsExecuting(false)
    }
  }

  const agentsList = [
    {
      id: 'lead_finder' as const,
      name: 'Autonomous Lead Finder',
      desc: 'Scans target industries, identifies high-intent B2B decision makers, and shortlists verified emails.',
      icon: Building2,
      badge: 'Lead Gen Engine'
    },
    {
      id: 'supplier_discovery' as const,
      name: 'Supplier Procurement Copilot',
      desc: 'Evaluates Tier-1 global manufacturers, audits compliance certifications, and formulates RFQs.',
      icon: PackageSearch,
      badge: 'Sourcing Copilot'
    },
    {
      id: 'creator_match' as const,
      name: 'Influencer & Creator Matchmaker',
      desc: 'Correlates audience demographics across YouTube & LinkedIn to recommend optimal collaboration deals.',
      icon: Users,
      badge: 'Creator Match'
    },
    {
      id: 'outreach_copywriter' as const,
      name: 'Cold Outreach Copy Engine',
      desc: 'Generates hyper-personalized sequence emails and LinkedIn DMs tailored to lead pain points.',
      icon: PenTool,
      badge: 'Sales Copy'
    }
  ]

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl flex items-center gap-2.5">
            <Sparkles className="size-7 text-primary animate-pulse" />
            AI Autonomous Agent & Co-Pilot Hub
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Dispatch autonomous generative agents to extract B2B intelligence, formulate procurement RFQs, and synthesize high-converting outreach copy.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('agents')}
            className={cn(
              'px-4 py-2 rounded-xl text-xs font-bold transition-all border',
              activeTab === 'agents'
                ? 'bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20'
                : 'bg-sidebar/40 text-muted-foreground border-sidebar-border hover:text-foreground'
            )}
          >
            Agent Command Center
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={cn(
              'px-4 py-2 rounded-xl text-xs font-bold transition-all border',
              activeTab === 'history'
                ? 'bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20'
                : 'bg-sidebar/40 text-muted-foreground border-sidebar-border hover:text-foreground'
            )}
          >
            Execution Logs ({logs.length})
          </button>
        </div>
      </div>

      {activeTab === 'agents' ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Agent Selection Grid */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="text-sm font-extrabold text-foreground uppercase tracking-wider flex items-center gap-2">
              <Cpu className="size-4 text-primary" /> Select Specialized AI Agent
            </h3>
            <div className="space-y-3">
              {agentsList.map((a) => {
                const Icon = a.icon
                const isSelected = selectedAgent === a.id
                return (
                  <div
                    key={a.id}
                    onClick={() => setSelectedAgent(a.id)}
                    className={cn(
                      'cursor-pointer rounded-2xl border p-4 transition-all duration-200 flex items-start gap-4',
                      isSelected
                        ? 'border-primary bg-primary/10 shadow-lg shadow-primary/10'
                        : 'border-sidebar-border bg-sidebar/50 hover:border-primary/40 hover:bg-sidebar'
                    )}
                  >
                    <div className={cn(
                      'rounded-xl p-2.5 shrink-0',
                      isSelected ? 'bg-primary text-primary-foreground' : 'bg-sidebar-border text-muted-foreground'
                    )}>
                      <Icon className="size-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-foreground truncate">{a.name}</h4>
                        <span className="text-[10px] font-bold uppercase rounded-md bg-primary/20 text-primary px-2 py-0.5 border border-primary/30">
                          {a.badge}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                        {a.desc}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Dispatch Form & Console */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl border border-sidebar-border bg-sidebar/60 p-6 backdrop-blur-md shadow-2xl">
              <h3 className="text-base font-bold text-foreground flex items-center gap-2 border-b border-sidebar-border pb-3">
                <Terminal className="size-5 text-primary" /> Agent Execution Workspace
              </h3>

              <form onSubmit={handleExecuteAgent} className="mt-4 space-y-4">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Target Niche / Industry Focus</label>
                  <Input
                    placeholder="e.g. Fintech, Healthcare AI, Corrugated Packaging"
                    value={targetIndustry}
                    onChange={(e) => setTargetIndustry(e.target.value)}
                    className="mt-1 bg-sidebar"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Agent Prompt / Task Directive *</label>
                  <textarea
                    rows={4}
                    placeholder="Enter explicit instructions for the AI co-pilot (e.g. 'Find verified Series A SaaS founders in London looking to scale sales pipelines')..."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    required
                    className="mt-1 flex w-full rounded-md border border-input bg-sidebar px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    type="submit"
                    disabled={isExecuting || !prompt}
                    className="gap-2 font-bold shadow-lg shadow-primary/20 px-6 py-5 text-base"
                  >
                    {isExecuting ? (
                      <>
                        <Loader2 className="size-5 animate-spin" /> Synthesizing Intelligence...
                      </>
                    ) : (
                      <>
                        <Zap className="size-5 fill-current" /> Dispatch Agent
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </div>

            {/* Output Stream Box */}
            <AnimatePresence>
              {latestOutput && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl border border-primary/40 bg-sidebar/90 p-6 shadow-2xl space-y-4"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-sidebar-border">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-5 text-emerald-400" />
                      <span className="text-sm font-bold text-foreground">{latestOutput.agent_name} Output</span>
                    </div>
                    <span className="text-xs font-mono text-muted-foreground">
                      Execution latency: {latestOutput.execution_time_ms}ms
                    </span>
                  </div>
                  <div className="prose prose-invert max-w-none text-sm text-foreground/90 whitespace-pre-wrap font-sans bg-background/50 p-4 rounded-xl border border-sidebar-border/60">
                    {latestOutput.output_result}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      ) : (
        /* History Logs Tab */
        <div className="space-y-4">
          {isLoading ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="size-8 animate-spin text-primary" />
            </div>
          ) : logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-sidebar-border py-16 text-center">
              <Bot className="size-12 text-muted-foreground/40" />
              <h3 className="mt-4 text-base font-bold text-foreground">No Execution Logs Recorded</h3>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Dispatch an agent from the Command Center to record synthetic intelligence reports here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {logs.map((l) => (
                <div
                  key={l.id}
                  className="rounded-2xl border border-sidebar-border bg-sidebar/40 p-6 backdrop-blur-md space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <span className="text-sm font-bold text-primary flex items-center gap-2">
                      <Bot className="size-4" /> {l.agent_name}
                    </span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1.5 font-mono">
                      <Clock className="size-3.5" /> {new Date(l.created_at).toLocaleString()} ({l.execution_time_ms}ms)
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-muted-foreground bg-sidebar/80 p-2.5 rounded-lg border border-sidebar-border">
                    <strong>Prompt Directive:</strong> {l.prompt_input}
                  </p>
                  <div className="text-sm text-foreground whitespace-pre-wrap pt-1 leading-relaxed">
                    {l.output_result}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
