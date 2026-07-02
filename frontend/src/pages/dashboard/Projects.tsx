import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FolderKanban,
  Plus,
  FolderOpen,
  Building2,
  PackageSearch,
  Palette,
  Loader2,
  ArrowRight,
  MoreVertical
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { projectService, type Project } from '@/services/projectService'
import { cn } from '@/lib/utils'

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string>('All')

  // Form state
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Outreach')

  const fetchProjects = async () => {
    setIsLoading(true)
    try {
      const list = await projectService.getProjects()
      setProjects(list)
    } catch (err) {
      console.error('Failed to load projects', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchProjects()
  }, [])

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name) return

    setIsSubmitting(true)
    try {
      await projectService.createProject({
        name,
        description,
        category
      })
      setIsCreating(false)
      setName('')
      setDescription('')
      await fetchProjects()
    } catch (err) {
      console.error('Failed to create project', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const filteredProjects = selectedCategory === 'All'
    ? projects
    : projects.filter(p => p.category.toLowerCase() === selectedCategory.toLowerCase())

  const getCategoryBadge = (cat: string) => {
    switch (cat.toLowerCase()) {
      case 'sourcing':
        return <span className="inline-flex items-center gap-1 rounded-md bg-blue-500/10 px-2.5 py-1 text-xs font-semibold text-blue-400 border border-blue-500/20"><PackageSearch className="size-3.5" /> {cat}</span>
      case 'influencer roster':
        return <span className="inline-flex items-center gap-1 rounded-md bg-pink-500/10 px-2.5 py-1 text-xs font-semibold text-pink-400 border border-pink-500/20"><Palette className="size-3.5" /> {cat}</span>
      default:
        return <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/20"><Building2 className="size-3.5" /> {cat}</span>
    }
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl flex items-center gap-2.5">
            <FolderKanban className="size-7 text-primary" />
            Projects Workspace
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Organize extracted B2B leads, shortlisted manufacturing suppliers, and influencer rosters into collaborative project folders.
          </p>
        </div>
        <Button onClick={() => setIsCreating(true)} className="gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/30 font-semibold">
          <Plus className="size-4" /> New Workspace Project
        </Button>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {['All', 'Outreach', 'Sourcing', 'Influencer Roster'].map(tab => (
          <button
            key={tab}
            onClick={() => setSelectedCategory(tab)}
            className={cn(
              'px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap border',
              selectedCategory === tab
                ? 'bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20'
                : 'bg-sidebar/40 text-muted-foreground border-sidebar-border hover:bg-sidebar/80 hover:text-foreground'
            )}
          >
            {tab} Projects
          </button>
        ))}
      </div>

      {/* Create Modal */}
      <AnimatePresence>
        {isCreating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-lg rounded-2xl border border-sidebar-border bg-sidebar p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between pb-4 border-b border-sidebar-border">
                <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <FolderOpen className="size-5 text-primary" /> Create New Workspace Folder
                </h2>
                <Button variant="ghost" size="sm" onClick={() => setIsCreating(false)}>Cancel</Button>
              </div>

              <form onSubmit={handleCreateProject} className="space-y-4 pt-4">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Project Name *</label>
                  <Input
                    placeholder="e.g. Enterprise Fintech Outreach List Q4"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Workspace Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1 flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring text-foreground"
                  >
                    <option value="Outreach" className="bg-sidebar">Outreach Pipeline (Business Leads)</option>
                    <option value="Sourcing" className="bg-sidebar">Sourcing Pipeline (Suppliers & RFQs)</option>
                    <option value="Influencer Roster" className="bg-sidebar">Influencer Roster (Creators)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Objective / Description</label>
                  <textarea
                    rows={3}
                    placeholder="Describe the goals or target audience criteria of this project folder..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="mt-1 flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-sidebar-border">
                  <Button type="button" variant="outline" onClick={() => setIsCreating(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSubmitting} className="gap-2 font-bold shadow-md shadow-primary/20">
                    {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
                    Create Workspace
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grid */}
      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-sidebar-border py-16 text-center">
          <FolderOpen className="size-12 text-muted-foreground/40" />
          <h3 className="mt-4 text-base font-bold text-foreground">No Projects Found</h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Create your first project folder to begin saving discovered business leads, suppliers, and creators.
          </p>
          <Button onClick={() => setIsCreating(true)} className="mt-6 gap-2">
            <Plus className="size-4" /> Create Project
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((p) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="group relative flex flex-col justify-between rounded-2xl border border-sidebar-border bg-sidebar/50 p-6 backdrop-blur-md transition-all hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  {getCategoryBadge(p.category)}
                  <button className="text-muted-foreground hover:text-foreground">
                    <MoreVertical className="size-4" />
                  </button>
                </div>

                <h3 className="mt-4 text-lg font-bold text-foreground group-hover:text-primary transition-colors flex items-center gap-2">
                  <FolderOpen className="size-5 text-primary/80 shrink-0" />
                  <span className="truncate">{p.name}</span>
                </h3>

                <p className="mt-2 text-sm text-muted-foreground line-clamp-2 min-h-[40px]">
                  {p.description || 'No specific description provided for this workspace.'}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-sidebar-border/60 flex items-center justify-between">
                <div className="text-xs">
                  <span className="font-bold text-foreground text-sm">{p.items_count || 12}</span>
                  <span className="text-muted-foreground ml-1">Saved Entities</span>
                </div>
                <Button variant="ghost" size="sm" className="gap-1.5 text-xs font-semibold text-primary hover:text-primary hover:bg-primary/10">
                  Open Folder <ArrowRight className="size-3.5" />
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
