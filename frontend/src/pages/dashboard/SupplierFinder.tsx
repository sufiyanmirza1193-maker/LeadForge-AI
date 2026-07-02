import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  MapPin,
  Filter,
  PackageSearch,
  CheckCircle2,
  ShieldCheck,
  Award,
  Clock,
  Boxes,
  Send,
  ChevronRight,
  X,
  Loader2,
  Sparkles,
  Mail
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { supplierService } from '@/services/supplierService'
import type { Supplier } from '@/types'
import { cn } from '@/lib/utils'

const CATEGORIES = [
  'All Categories',
  'Office Furniture',
  'Electronics & IT',
  'Packaging & Printing',
  'Industrial & Manufacturing',
  'Apparel & Textiles'
]

export default function SupplierFinder() {
  const [keyword, setKeyword] = useState('')
  const [location, setLocation] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All Categories')
  const [maxMoq, setMaxMoq] = useState<number | undefined>(undefined)
  const [verifiedOnly, setVerifiedOnly] = useState(false)
  
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [totalSuppliers, setTotalSuppliers] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  
  // Modal states
  const [selectedSupplierForDetails, setSelectedSupplierForDetails] = useState<Supplier | null>(null)
  const [rfqSupplier, setRfqSupplier] = useState<Supplier | null>(null)
  
  // RFQ Form state
  const [rfqProduct, setRfqProduct] = useState('')
  const [rfqQty, setRfqQty] = useState<number>(100)
  const [rfqTargetPrice, setRfqTargetPrice] = useState('')
  const [rfqDeadline, setRfqDeadline] = useState('')
  const [rfqDestination, setRfqDestination] = useState('New York, US')
  const [rfqNotes, setRfqNotes] = useState('')
  const [isSubmittingRfq, setIsSubmittingRfq] = useState(false)
  const [rfqSuccess, setRfqSuccess] = useState(false)

  const fetchSuppliers = async () => {
    setIsLoading(true)
    try {
      const res = await supplierService.searchSuppliers({
        keyword: keyword || undefined,
        location: location || undefined,
        category: selectedCategory !== 'All Categories' ? selectedCategory : undefined,
        max_moq: maxMoq,
        verified_only: verifiedOnly ? true : undefined,
      })
      setSuppliers(res.items || [])
      setTotalSuppliers(res.total || 0)
    } catch (err) {
      console.error('Failed to search suppliers', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchSuppliers()
  }, [selectedCategory, maxMoq, verifiedOnly])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    fetchSuppliers()
  }

  const handleOpenRfqModal = (sup: Supplier, defaultProduct?: string) => {
    setRfqSupplier(sup)
    setRfqProduct(defaultProduct || sup.top_products?.[0]?.name || `${sup.category} Bulk Order`)
    setRfqQty(sup.min_order_quantity || 100)
    setRfqSuccess(false)
  }

  const handleSubmitRfq = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!rfqSupplier) return

    setIsSubmittingRfq(true)
    try {
      await supplierService.submitRfqInquiry({
        supplier_id: rfqSupplier.id,
        product_name: rfqProduct,
        target_quantity: Number(rfqQty),
        target_price_per_unit: rfqTargetPrice || undefined,
        required_delivery_date: rfqDeadline || undefined,
        shipping_destination: rfqDestination,
        notes: rfqNotes || undefined,
      })
      setRfqSuccess(true)
    } catch (err) {
      console.error('Failed to submit RFQ:', err)
    } finally {
      setIsSubmittingRfq(false)
    }
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header Block */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-foreground sm:text-3xl">Supplier & Wholesale Finder</h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-400 border border-emerald-500/20">
              <ShieldCheck className="h-3.5 w-3.5" /> Direct Factory Pricing
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Locate vetted B2B manufacturers, evaluate MOQ tiers, inspect sample policies, and dispatch priority Request for Quotations (RFQs).
          </p>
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
                placeholder="Search products e.g., Ergonomic office chairs, USB-C docks, Mailers..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="pl-10 bg-background/60 border-sidebar-border focus:border-primary"
              />
            </div>

            {/* Location Input */}
            <div className="relative md:col-span-4">
              <MapPin className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Factory region e.g., United States, China..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="pl-10 bg-background/60 border-sidebar-border focus:border-primary"
              />
            </div>

            {/* Search Submit Button */}
            <div className="md:col-span-3 flex gap-2">
              <Button type="submit" className="w-full gradient-primary text-white font-medium">
                Find Suppliers
              </Button>
              {(keyword || location || selectedCategory !== 'All Categories' || maxMoq !== undefined || verifiedOnly) && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setKeyword('')
                    setLocation('')
                    setSelectedCategory('All Categories')
                    setMaxMoq(undefined)
                    setVerifiedOnly(false)
                  }}
                  className="px-3 text-muted-foreground hover:text-foreground"
                >
                  Clear
                </Button>
              )}
            </div>
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-sidebar-border/50">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mr-1 flex items-center gap-1">
                <Filter className="h-3 w-3" /> Category:
              </span>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    'rounded-full px-3 py-1 text-xs font-medium transition-all',
                    selectedCategory === cat
                      ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20'
                      : 'bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Max MOQ:</span>
                {[undefined, 50, 200].map((moq) => (
                  <button
                    key={moq ?? 'all'}
                    type="button"
                    onClick={() => setMaxMoq(moq)}
                    className={cn(
                      'rounded-lg px-2.5 py-1 text-xs font-medium border transition-all',
                      maxMoq === moq
                        ? 'border-primary bg-primary/10 text-primary font-bold'
                        : 'border-sidebar-border bg-background/40 text-muted-foreground hover:border-muted-foreground'
                    )}
                  >
                    {moq === undefined ? 'Any MOQ' : `≤ ${moq} units`}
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
                Verified Only
              </label>
            </div>
          </div>
        </form>
      </div>

      {/* Results Summary */}
      <div className="flex items-center justify-between px-1">
        <p className="text-sm font-medium text-muted-foreground">
          Showing <span className="font-bold text-foreground">{totalSuppliers}</span> verified manufacturers
        </p>
      </div>

      {/* Suppliers Discovery Grid */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
          <p className="text-sm font-medium">Scanning manufacturing hubs & catalogs...</p>
        </div>
      ) : suppliers.length === 0 ? (
        <div className="glass-card rounded-2xl border border-sidebar-border p-16 text-center">
          <PackageSearch className="h-12 w-12 text-muted-foreground/40 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-foreground">No suppliers matched your criteria</h3>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto mt-1">
            Try searching a broader keyword or resetting category filters.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => {
              setKeyword('')
              setLocation('')
              setSelectedCategory('All Categories')
              setMaxMoq(undefined)
            }}
          >
            Reset Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {suppliers.map((sup) => (
            <motion.div
              key={sup.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card flex flex-col justify-between rounded-2xl border border-sidebar-border p-6 shadow-xl transition-all hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/5"
            >
              <div>
                {/* Card Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 text-primary font-bold text-xl">
                      {sup.company_name[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-bold text-foreground text-base leading-tight">
                          {sup.company_name}
                        </h3>
                        {sup.is_verified && (
                          <span title="Verified Tier-1 Manufacturer">
                            <CheckCircle2 className="h-4 w-4 text-blue-400 shrink-0" />
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5">
                        <MapPin className="h-3 w-3 text-primary/70" />
                        {sup.city}, {sup.country} • <span className="text-foreground font-medium">{sup.category}</span>
                      </p>
                    </div>
                  </div>

                  <span className="rounded-full bg-muted/60 px-2.5 py-1 text-xs font-bold text-foreground border border-sidebar-border">
                    {sup.price_tier} Tier
                  </span>
                </div>

                {/* Key Metrics Pill Bar */}
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-muted/30 border border-sidebar-border/60 p-3 flex items-center gap-2.5">
                    <Boxes className="h-4 w-4 text-primary shrink-0" />
                    <div>
                      <span className="text-[10px] uppercase font-bold text-muted-foreground block">Min Order (MOQ)</span>
                      <span className="text-xs font-extrabold text-foreground">{sup.min_order_quantity} Units</span>
                    </div>
                  </div>

                  <div className="rounded-xl bg-muted/30 border border-sidebar-border/60 p-3 flex items-center gap-2.5">
                    <Clock className="h-4 w-4 text-emerald-400 shrink-0" />
                    <div>
                      <span className="text-[10px] uppercase font-bold text-muted-foreground block">Lead Time</span>
                      <span className="text-xs font-bold text-foreground">{sup.lead_time}</span>
                    </div>
                  </div>
                </div>

                {/* Top Products Highlights */}
                {sup.top_products && sup.top_products.length > 0 && (
                  <div className="mt-5 space-y-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
                      Featured Catalog Pricing:
                    </span>
                    <div className="space-y-1.5">
                      {sup.top_products.slice(0, 2).map((prod, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between rounded-lg bg-background/40 border border-sidebar-border/40 px-3 py-2 text-xs"
                        >
                          <span className="font-medium text-foreground truncate max-w-[220px]">{prod.name}</span>
                          <span className="font-bold text-primary shrink-0">{prod.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Certifications Badge row */}
                {sup.certifications && sup.certifications.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {sup.certifications.map((cert, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 rounded-md bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-muted-foreground border border-sidebar-border/40"
                      >
                        <Award className="h-3 w-3 text-amber-400" /> {cert}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-6 pt-4 border-t border-sidebar-border flex gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full text-xs"
                  onClick={() => setSelectedSupplierForDetails(sup)}
                >
                  Full Catalog & Specs
                </Button>
                <Button
                  size="sm"
                  className="w-full gradient-primary text-white text-xs font-semibold shadow-md shadow-primary/20"
                  onClick={() => handleOpenRfqModal(sup)}
                >
                  <Send className="mr-1.5 h-3.5 w-3.5" /> Submit RFQ
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Full Specs & Catalog Drawer */}
      <AnimatePresence>
        {selectedSupplierForDetails && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedSupplierForDetails(null)}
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
                <div className="flex items-center gap-2.5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary font-bold text-lg">
                    {selectedSupplierForDetails.company_name[0]}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-foreground leading-tight">{selectedSupplierForDetails.company_name}</h3>
                    <p className="text-xs text-muted-foreground">{selectedSupplierForDetails.city}, {selectedSupplierForDetails.country}</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setSelectedSupplierForDetails(null)}>
                  <X className="h-5 w-5 text-muted-foreground hover:text-foreground" />
                </Button>
              </div>

              <div className="space-y-6 mt-6">
                {/* Sample Policy Callout */}
                <div className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-4 text-xs">
                  <span className="font-bold text-blue-400 block flex items-center gap-1.5 mb-1">
                    <Sparkles className="h-4 w-4" /> Sample Evaluation Policy
                  </span>
                  <p className="text-muted-foreground leading-relaxed">
                    {selectedSupplierForDetails.sample_policy}
                  </p>
                </div>

                {/* Sales Representative Contact */}
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Dedicated Bulk Representative</h4>
                  <div className="rounded-xl border border-sidebar-border bg-muted/20 p-3.5 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-sm text-foreground">{selectedSupplierForDetails.contact_name || 'B2B Sales Desk'}</p>
                      <p className="text-xs text-muted-foreground">{selectedSupplierForDetails.contact_role || 'Account Executive'}</p>
                    </div>
                    <div className="flex gap-2">
                      <a href={`mailto:${selectedSupplierForDetails.email}`}>
                        <Button size="sm" variant="outline" className="text-xs">
                          <Mail className="h-3.5 w-3.5 mr-1" /> Email
                        </Button>
                      </a>
                    </div>
                  </div>
                </div>

                {/* Full Products List */}
                {selectedSupplierForDetails.top_products && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Complete Wholesale Pricing Catalog</h4>
                    <div className="space-y-2">
                      {selectedSupplierForDetails.top_products.map((prod, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between rounded-xl border border-sidebar-border bg-background/50 p-3.5 text-xs"
                        >
                          <div>
                            <span className="font-semibold text-foreground block text-sm">{prod.name}</span>
                            <span className="text-muted-foreground text-[11px] mt-0.5 block">Standard factory specification</span>
                          </div>
                          <div className="text-right">
                            <span className="font-extrabold text-primary text-sm block">{prod.price}</span>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 px-2 text-[11px] text-primary hover:bg-primary/10 mt-1"
                              onClick={() => {
                                const s = selectedSupplierForDetails
                                setSelectedSupplierForDetails(null)
                                handleOpenRfqModal(s, prod.name)
                              }}
                            >
                              Order This <ChevronRight className="ml-1 h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Description */}
                {selectedSupplierForDetails.description && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Facility Overview</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed rounded-xl border border-sidebar-border p-3.5 bg-muted/10">
                      {selectedSupplierForDetails.description}
                    </p>
                  </div>
                )}

                {/* Drawer Footer */}
                <div className="pt-4 border-t border-sidebar-border flex gap-3">
                  <Button
                    className="w-full gradient-primary text-white font-semibold"
                    onClick={() => {
                      const s = selectedSupplierForDetails
                      setSelectedSupplierForDetails(null)
                      handleOpenRfqModal(s)
                    }}
                  >
                    Submit RFQ Inquiry
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Request for Quotation (RFQ) Modal */}
      <AnimatePresence>
        {rfqSupplier && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isSubmittingRfq && setRfqSupplier(null)}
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
                      <Send className="h-4 w-4 text-primary" /> Request for Quotation (RFQ)
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Direct factory priority dispatch to <span className="font-semibold text-foreground">{rfqSupplier.company_name}</span>
                    </p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => setRfqSupplier(null)} disabled={isSubmittingRfq}>
                    <X className="h-5 w-5 text-muted-foreground" />
                  </Button>
                </div>

                {rfqSuccess ? (
                  <div className="py-10 text-center space-y-4">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      <CheckCircle2 className="h-8 w-8" />
                    </div>
                    <h4 className="text-xl font-bold text-foreground">RFQ Successfully Dispatched!</h4>
                    <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
                      Your quotation request for <span className="font-bold text-foreground">{rfqQty} units</span> of{' '}
                      <span className="font-bold text-foreground">{rfqProduct}</span> has been routed directly to{' '}
                      <span className="font-bold text-foreground">{rfqSupplier.contact_name}</span>. Expect a factory pricing sheet within 24 hours.
                    </p>
                    <div className="pt-4">
                      <Button
                        className="gradient-primary text-white font-medium px-8"
                        onClick={() => setRfqSupplier(null)}
                      >
                        Done
                      </Button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitRfq} className="mt-5 space-y-4 text-left">
                    {/* Target Product */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-foreground">Product / Custom Specification *</label>
                      <Input
                        required
                        value={rfqProduct}
                        onChange={(e) => setRfqProduct(e.target.value)}
                        placeholder="e.g. ErgoTask Pro X1 Chair (Black Mesh)"
                        className="bg-background/60 border-sidebar-border"
                      />
                    </div>

                    {/* Target Quantity & Price */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-foreground flex items-center justify-between">
                          <span>Target Quantity *</span>
                          <span className="text-[10px] text-muted-foreground">MOQ: {rfqSupplier.min_order_quantity}</span>
                        </label>
                        <Input
                          type="number"
                          required
                          min={1}
                          value={rfqQty}
                          onChange={(e) => setRfqQty(Number(e.target.value))}
                          className="bg-background/60 border-sidebar-border font-bold"
                        />
                        <div className="flex gap-1 pt-1">
                          {[50, 100, 250, 500].map((q) => (
                            <button
                              key={q}
                              type="button"
                              onClick={() => setRfqQty(q)}
                              className="rounded bg-muted/60 px-2 py-0.5 text-[10px] font-medium text-muted-foreground hover:bg-primary/20 hover:text-primary"
                            >
                              {q}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-foreground">Target Unit Price (Optional)</label>
                        <Input
                          placeholder="e.g. $125 / unit"
                          value={rfqTargetPrice}
                          onChange={(e) => setRfqTargetPrice(e.target.value)}
                          className="bg-background/60 border-sidebar-border"
                        />
                      </div>
                    </div>

                    {/* Deadline & Destination */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-foreground">Required Delivery Timeline</label>
                        <Input
                          placeholder="e.g. Within 3 weeks"
                          value={rfqDeadline}
                          onChange={(e) => setRfqDeadline(e.target.value)}
                          className="bg-background/60 border-sidebar-border"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-foreground">Shipping Destination *</label>
                        <Input
                          required
                          placeholder="e.g. New York, NY (USA)"
                          value={rfqDestination}
                          onChange={(e) => setRfqDestination(e.target.value)}
                          className="bg-background/60 border-sidebar-border"
                        />
                      </div>
                    </div>

                    {/* Notes */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-foreground">Custom Notes / Customization Req</label>
                      <textarea
                        rows={3}
                        placeholder="Specify custom logo branding, color requirements, or certification attachments..."
                        value={rfqNotes}
                        onChange={(e) => setRfqNotes(e.target.value)}
                        className="w-full rounded-md border border-sidebar-border bg-background/60 px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                      />
                    </div>

                    {/* Submit Actions */}
                    <div className="pt-4 border-t border-sidebar-border flex items-center justify-end gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setRfqSupplier(null)}
                        disabled={isSubmittingRfq}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={isSubmittingRfq}
                        className="gradient-primary text-white font-semibold px-6 shadow-lg shadow-primary/20"
                      >
                        {isSubmittingRfq ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-1.5 h-3.5 w-3.5" />}
                        Dispatch RFQ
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
