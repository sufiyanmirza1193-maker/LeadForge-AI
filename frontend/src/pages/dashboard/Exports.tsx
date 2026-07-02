import { useState, useEffect } from 'react'
import {
  Download,
  FileSpreadsheet,
  FileText,
  Search,
  Loader2,
  RefreshCw,
  Sparkles,
  Database
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { exportService, type ExportRecord } from '@/services/exportService'
import { cn } from '@/lib/utils'

export default function Exports() {
  const [exports, setExports] = useState<ExportRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedFormat, setSelectedFormat] = useState<string>('All')

  const fetchExports = async () => {
    setIsLoading(true)
    try {
      const list = await exportService.getExports()
      setExports(list)
    } catch (err) {
      console.error('Failed to load exports', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchExports()
  }, [])

  const filteredExports = exports.filter(e => {
    const matchesSearch = e.file_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.module_source.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFormat = selectedFormat === 'All' || e.file_format.toLowerCase() === selectedFormat.toLowerCase()
    return matchesSearch && matchesFormat
  })

  const handleReDownload = (record: ExportRecord) => {
    // Generate dummy CSV/XLSX download trigger to simulate immediate re-download
    const content = `LeadForge AI Re-Exported Log\nFile: ${record.file_name}\nSource: ${record.module_source}\nRows: ${record.row_count}\nGenerated: ${new Date().toISOString()}`
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', record.file_name)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl flex items-center gap-2.5">
            <Download className="size-7 text-primary" />
            Export History & Dataset Center
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Access, filter, and re-download all previously generated Excel (.xlsx) and CSV datasets saved in your cloud repository.
          </p>
        </div>
        <Button onClick={fetchExports} variant="outline" className="gap-2 font-semibold">
          <RefreshCw className={cn('size-4', isLoading && 'animate-spin')} /> Refresh Log
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-sidebar-border bg-sidebar/50 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between text-muted-foreground text-xs font-semibold">
            <span>TOTAL EXPORTS GENERATED</span>
            <FileSpreadsheet className="size-4 text-primary" />
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">{exports.length}</p>
          <p className="mt-1 text-xs text-muted-foreground">Stored securely in PostgreSQL</p>
        </div>
        <div className="rounded-xl border border-sidebar-border bg-sidebar/50 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between text-muted-foreground text-xs font-semibold">
            <span>TOTAL EXTRACTED RECORDS</span>
            <Database className="size-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">
            {exports.reduce((acc, e) => acc + (e.row_count || 0), 0).toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-emerald-400">Across businesses & suppliers</p>
        </div>
        <div className="rounded-xl border border-sidebar-border bg-sidebar/50 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between text-muted-foreground text-xs font-semibold">
            <span>CLOUD STORAGE USAGE</span>
            <Sparkles className="size-4 text-purple-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">
            {(exports.reduce((acc, e) => acc + (e.file_size_kb || 0), 0) / 1024).toFixed(2)} MB
          </p>
          <p className="mt-1 text-xs text-purple-400">Unlimited enterprise storage</p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-sidebar-border bg-sidebar/40 p-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            placeholder="Search by filename or source module..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-sidebar"
          />
        </div>
        <div className="flex items-center gap-2">
          {['All', 'xlsx', 'csv'].map((fmt) => (
            <button
              key={fmt}
              onClick={() => setSelectedFormat(fmt)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all border',
                selectedFormat === fmt
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-sidebar/60 text-muted-foreground border-sidebar-border hover:text-foreground'
              )}
            >
              {fmt}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      ) : filteredExports.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-sidebar-border py-16 text-center">
          <FileSpreadsheet className="size-12 text-muted-foreground/40" />
          <h3 className="mt-4 text-base font-bold text-foreground">No Export Log Found</h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Perform a search in Business Finder or Supplier Finder and click Export to save spreadsheets here.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-sidebar-border overflow-hidden bg-sidebar/30 backdrop-blur-md shadow-xl">
          <table className="w-full text-left text-sm">
            <thead className="bg-sidebar/80 border-b border-sidebar-border text-xs font-bold uppercase text-muted-foreground">
              <tr>
                <th className="p-4">Dataset Name</th>
                <th className="p-4">Format</th>
                <th className="p-4">Source Module</th>
                <th className="p-4">Records</th>
                <th className="p-4">File Size</th>
                <th className="p-4">Generated</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sidebar-border/60">
              {filteredExports.map((e) => (
                <tr key={e.id} className="hover:bg-sidebar/50 transition-colors">
                  <td className="p-4 font-bold text-foreground flex items-center gap-2.5">
                    {e.file_format === 'xlsx' ? (
                      <FileSpreadsheet className="size-5 text-emerald-400 shrink-0" />
                    ) : (
                      <FileText className="size-5 text-blue-400 shrink-0" />
                    )}
                    <span className="truncate max-w-xs">{e.file_name}</span>
                  </td>
                  <td className="p-4">
                    <span className={cn(
                      'inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase border',
                      e.file_format === 'xlsx'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                    )}>
                      .{e.file_format}
                    </span>
                  </td>
                  <td className="p-4 font-semibold text-foreground">{e.module_source}</td>
                  <td className="p-4 font-bold text-primary">{e.row_count} rows</td>
                  <td className="p-4 text-muted-foreground">{e.file_size_kb} KB</td>
                  <td className="p-4 text-xs text-muted-foreground">
                    {new Date(e.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-4 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleReDownload(e)}
                      className="gap-1.5 font-bold shadow-sm hover:bg-primary hover:text-primary-foreground transition-all"
                    >
                      <Download className="size-3.5" /> Re-Download
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
