import { motion } from 'motion/react'
import {
  Building2,
  PackageSearch,
  Palette,
  MessageSquare,
  TrendingUp,
  ArrowUpRight,
  Search,
  FileSpreadsheet,
  Users,
  Activity,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/stores/authStore'

const stats = [
  { title: 'Leads Found', value: '2,847', change: '+12.5%', icon: Building2, color: 'text-blue-500', bgColor: 'bg-blue-500/10' },
  { title: 'Suppliers', value: '1,234', change: '+8.2%', icon: PackageSearch, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10' },
  { title: 'Creators', value: '856', change: '+23.1%', icon: Palette, color: 'text-violet-500', bgColor: 'bg-violet-500/10' },
  { title: 'Messages', value: '142', change: '+5.4%', icon: MessageSquare, color: 'text-amber-500', bgColor: 'bg-amber-500/10' },
]

const recentActivity = [
  { id: 1, type: 'search', title: 'Searched "Marketing Agencies in NYC"', time: '2 minutes ago', icon: Search },
  { id: 2, type: 'export', title: 'Exported 150 leads to Google Sheets', time: '1 hour ago', icon: FileSpreadsheet },
  { id: 3, type: 'creator', title: 'Sent collaboration invite to @creator_jane', time: '3 hours ago', icon: Users },
  { id: 4, type: 'lead', title: 'New lead score update: TechCorp Inc (85/100)', time: '5 hours ago', icon: TrendingUp },
  { id: 5, type: 'message', title: 'New message from SupplyCo Ltd', time: '6 hours ago', icon: MessageSquare },
]

const quickActions = [
  { title: 'Find Businesses', description: 'Search by keyword & location', icon: Building2, href: '/dashboard/business' },
  { title: 'Find Suppliers', description: 'Discover nearby suppliers', icon: PackageSearch, href: '/dashboard/suppliers' },
  { title: 'Browse Creators', description: 'Explore creator marketplace', icon: Palette, href: '/dashboard/creators' },
  { title: 'View Analytics', description: 'Check your performance', icon: Activity, href: '/dashboard/analytics' },
]

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
}

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
}

export default function Overview() {
  const { user } = useAuthStore()
  const firstName = user?.full_name?.split(' ')[0] || 'there'

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Welcome */}
      <motion.div variants={item}>
        <div className="glass-card rounded-2xl p-6 lg:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold lg:text-3xl">
                Welcome back, <span className="gradient-text">{firstName}</span> 👋
              </h1>
              <p className="mt-1 text-muted-foreground">
                Here&apos;s what&apos;s happening with your leads today.
              </p>
            </div>
            <Button className="gradient-primary text-white border-0 hover:opacity-90 shrink-0">
              <Search className="mr-2 size-4" />
              New Search
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <motion.div key={stat.title} variants={item}>
            <Card className="glass-card border-border/50 hover:glow-sm transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className={`rounded-lg p-2.5 ${stat.bgColor}`}>
                    <stat.icon className={`size-5 ${stat.color}`} />
                  </div>
                  <div className="flex items-center gap-1 text-sm font-medium text-emerald-500">
                    <ArrowUpRight className="size-4" />
                    {stat.change}
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Quick Actions */}
        <motion.div variants={item} className="lg:col-span-1">
          <Card className="glass-card border-border/50 h-full">
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {quickActions.map((action) => (
                <button
                  key={action.title}
                  className="flex w-full items-center gap-3 rounded-lg border border-border/50 p-3 text-left transition-all hover:bg-muted/50 hover:border-primary/20"
                >
                  <div className="rounded-lg bg-primary/10 p-2">
                    <action.icon className="size-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{action.title}</p>
                    <p className="text-xs text-muted-foreground">{action.description}</p>
                  </div>
                  <ArrowUpRight className="ml-auto size-4 text-muted-foreground" />
                </button>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Activity */}
        <motion.div variants={item} className="lg:col-span-2">
          <Card className="glass-card border-border/50 h-full">
            <CardHeader>
              <CardTitle className="text-lg">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3">
                    <div className="rounded-lg bg-muted p-2 mt-0.5">
                      <activity.icon className="size-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{activity.title}</p>
                      <p className="text-xs text-muted-foreground">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Activity Chart Placeholder */}
      <motion.div variants={item}>
        <Card className="glass-card border-border/50">
          <CardHeader>
            <CardTitle className="text-lg">Lead Activity (Last 30 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-1.5 h-48">
              {Array.from({ length: 30 }, (_, i) => {
                const height = 20 + Math.random() * 80
                return (
                  <motion.div
                    key={i}
                    initial={{ height: 0 }}
                    animate={{ height: `${height}%` }}
                    transition={{ duration: 0.5, delay: i * 0.02 }}
                    className="flex-1 rounded-t-sm bg-primary/30 hover:bg-primary/50 transition-colors cursor-pointer"
                  />
                )
              })}
            </div>
            <div className="mt-2 flex justify-between text-xs text-muted-foreground">
              <span>30 days ago</span>
              <span>Today</span>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}
