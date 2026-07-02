import { useState } from 'react'
import {
  Settings as SettingsIcon,
  Key,
  Bell,
  Webhook,
  CheckCircle2,
  Copy,
  RefreshCw,
  Save
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function Settings() {
  const [apiKey, setApiKey] = useState('lf_live_9a8f7b2c6d4e1a0b3c5d7e9f')
  const [isCopied, setIsCopied] = useState(false)
  const [webhookUrl, setWebhookUrl] = useState('https://api.yourcompany.com/v1/leadforge-webhook')
  const [emailAlerts, setEmailAlerts] = useState(true)
  const [aiAutomations, setAiAutomations] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  const handleCopyKey = () => {
    navigator.clipboard.writeText(apiKey)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 2000)
  }

  const handleRegenerateKey = () => {
    const randomHex = Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
    setApiKey(`lf_live_${randomHex}`)
  }

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setTimeout(() => {
      setIsSaving(false)
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 3000)
    }, 800)
  }

  return (
    <div className="space-y-8 pb-12 max-w-5xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl flex items-center gap-2.5">
          <SettingsIcon className="size-7 text-primary" />
          Platform & API Settings
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configure API webhooks, manage enterprise developer tokens, and adjust real-time notification preferences.
        </p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* API Keys Card */}
        <div className="rounded-2xl border border-sidebar-border bg-sidebar/50 p-6 backdrop-blur-md shadow-xl space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-sidebar-border">
            <Key className="size-5 text-primary" />
            <div>
              <h2 className="text-base font-bold text-foreground">Developer API Keys</h2>
              <p className="text-xs text-muted-foreground">Use this API token to connect LeadForge AI search engines directly into your custom CRM or n8n workflows.</p>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase">Production API Secret Key</label>
            <div className="mt-1.5 flex flex-col sm:flex-row gap-2">
              <Input
                readOnly
                value={apiKey}
                className="font-mono text-xs bg-background/80 text-foreground flex-1"
              />
              <div className="flex gap-2">
                <Button type="button" variant="outline" size="sm" onClick={handleCopyKey} className="gap-1.5">
                  {isCopied ? <CheckCircle2 className="size-4 text-emerald-400" /> : <Copy className="size-4" />}
                  {isCopied ? 'Copied!' : 'Copy'}
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={handleRegenerateKey} className="gap-1.5 text-amber-400 hover:text-amber-300">
                  <RefreshCw className="size-4" /> Roll Key
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Webhooks Card */}
        <div className="rounded-2xl border border-sidebar-border bg-sidebar/50 p-6 backdrop-blur-md shadow-xl space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-sidebar-border">
            <Webhook className="size-5 text-blue-400" />
            <div>
              <h2 className="text-base font-bold text-foreground">Outbound Webhook Integrations</h2>
              <p className="text-xs text-muted-foreground">Receive real-time HTTP POST notifications when autonomous agents extract new verified leads or creator applications.</p>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase">Webhook Endpoint URL</label>
            <Input
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              placeholder="https://yourdomain.com/webhooks/leadforge"
              className="mt-1.5 bg-background/80 font-mono text-xs"
            />
          </div>
        </div>

        {/* Preferences Card */}
        <div className="rounded-2xl border border-sidebar-border bg-sidebar/50 p-6 backdrop-blur-md shadow-xl space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-sidebar-border">
            <Bell className="size-5 text-emerald-400" />
            <div>
              <h2 className="text-base font-bold text-foreground">Notification & Automation Preferences</h2>
              <p className="text-xs text-muted-foreground">Manage how your workspace alerts and background discovery tasks execute.</p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-foreground">Real-Time Email Notifications</h4>
              <p className="text-xs text-muted-foreground">Send daily export summaries and campaign applicant alerts to your verified email.</p>
            </div>
            <input
              type="checkbox"
              checked={emailAlerts}
              onChange={(e) => setEmailAlerts(e.target.checked)}
              className="size-5 rounded border-sidebar-border bg-sidebar accent-primary cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-sidebar-border/60">
            <div>
              <h4 className="text-sm font-bold text-foreground">Autonomous AI Background Enrichment</h4>
              <p className="text-xs text-muted-foreground">Automatically run compliance checks and email verification whenever new businesses are imported.</p>
            </div>
            <input
              type="checkbox"
              checked={aiAutomations}
              onChange={(e) => setAiAutomations(e.target.checked)}
              className="size-5 rounded border-sidebar-border bg-sidebar accent-primary cursor-pointer"
            />
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-end gap-4 pt-2">
          {saveSuccess && (
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 animate-fade-in">
              <CheckCircle2 className="size-4" /> Settings saved successfully!
            </span>
          )}
          <Button type="submit" disabled={isSaving} className="gap-2 font-bold px-6 py-5 shadow-lg shadow-primary/20">
            <Save className="size-4" /> Save Configuration
          </Button>
        </div>
      </form>
    </div>
  )
}
