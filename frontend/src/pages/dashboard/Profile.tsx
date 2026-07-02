import { useState } from 'react'
import {
  User as UserIcon,
  Briefcase,
  CheckCircle2,
  Save,
  ShieldCheck,
  Camera
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function Profile() {
  const [fullName, setFullName] = useState('Alexander Vance')
  const [email, setEmail] = useState('alexander.vance@enterprise-leadforge.ai')
  const [companyName, setCompanyName] = useState('Vance Enterprise Technologies')
  const [roleTitle, setRoleTitle] = useState('Head of Strategic Partnerships & Growth')
  const [websiteUrl, setWebsiteUrl] = useState('https://vance-enterprise.ai')
  const [linkedinUrl, setLinkedinUrl] = useState('https://linkedin.com/in/alexandervance')
  const [bio, setBio] = useState('Leading B2B growth operations and multi-channel influencer collaboration campaigns for high-velocity SaaS products.')
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setTimeout(() => {
      setIsSaving(false)
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 3000)
    }, 800)
  }

  return (
    <div className="space-y-8 pb-12 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl flex items-center gap-2.5">
          <UserIcon className="size-7 text-primary" />
          Enterprise Account Profile
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Update your corporate identity, bio details, and social channels displayed on brand collaboration requests.
        </p>
      </div>

      {/* Identity Card */}
      <div className="rounded-2xl border border-sidebar-border bg-sidebar/50 p-6 backdrop-blur-md shadow-xl flex flex-col sm:flex-row items-center gap-6">
        <div className="relative group">
          <div className="size-24 rounded-full bg-gradient-to-tr from-primary to-blue-600 flex items-center justify-center text-3xl font-extrabold text-white shadow-xl">
            AV
          </div>
          <button className="absolute bottom-0 right-0 rounded-full bg-sidebar border border-sidebar-border p-2 text-muted-foreground hover:text-foreground shadow-md transition-colors">
            <Camera className="size-4" />
          </button>
        </div>
        <div className="text-center sm:text-left flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <h2 className="text-xl font-extrabold text-foreground">{fullName}</h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary border border-primary/20 self-center sm:self-auto">
              <ShieldCheck className="size-3.5" /> Verified Brand Executive
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">{roleTitle} at <strong className="text-foreground">{companyName}</strong></p>
          <p className="text-xs text-muted-foreground font-mono mt-0.5">{email}</p>
        </div>
      </div>

      {/* Edit Form */}
      <form onSubmit={handleSaveProfile} className="rounded-2xl border border-sidebar-border bg-sidebar/50 p-6 backdrop-blur-md shadow-xl space-y-5">
        <h3 className="text-base font-bold text-foreground border-b border-sidebar-border pb-3 flex items-center gap-2">
          <Briefcase className="size-5 text-primary" /> Professional Identity & Bio
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase">Full Name *</label>
            <Input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase">Corporate Email Address *</label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1 font-mono text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase">Organization / Company Name</label>
            <Input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase">Role Title</label>
            <Input
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              className="mt-1"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase">Company Website URL</label>
            <Input
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              className="mt-1 font-mono text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase">LinkedIn Profile URL</label>
            <Input
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              className="mt-1 font-mono text-xs"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase">Executive & Company Bio</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="mt-1 flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          />
        </div>

        <div className="flex items-center justify-end gap-4 pt-3 border-t border-sidebar-border">
          {saveSuccess && (
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 animate-fade-in">
              <CheckCircle2 className="size-4" /> Profile updated successfully!
            </span>
          )}
          <Button type="submit" disabled={isSaving} className="gap-2 font-bold px-6 py-5 shadow-lg shadow-primary/20">
            <Save className="size-4" /> Save Profile Details
          </Button>
        </div>
      </form>
    </div>
  )
}
