import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  MessageSquare,
  Search,
  Sparkles,
  Send,
  FileText,
  DollarSign,
  ShieldCheck,
  CheckCircle2,
  Loader2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { messageService } from '@/services/messageService'
import type { Conversation, Message } from '@/types'
import { cn } from '@/lib/utils'

export default function Messages() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null)
  const [activeConv, setActiveConv] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  
  const [searchQuery, setSearchQuery] = useState('')
  const [inputMessage, setInputMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [isAiSuggesting, setIsAiSuggesting] = useState(false)
  const [aiReason, setAiReason] = useState<string | null>(null)
  const [showDealTerms, setShowDealTerms] = useState(true)

  const messagesEndRef = useRef<HTMLDivElement>(null)

  const fetchConversations = async () => {
    try {
      const list = await messageService.getConversations()
      setConversations(list)
      if (list.length > 0 && !selectedConvId) {
        setSelectedConvId(list[0].id)
      }
    } catch (err) {
      console.error('Failed to load conversations', err)
    }
  }

  const fetchConversationDetail = async (convId: string) => {
    try {
      const detail = await messageService.getConversationDetail(convId)
      setActiveConv(detail.conversation)
      setMessages(detail.messages)
      
      // Update unread badge in sidebar
      setConversations((prev) =>
        prev.map((c) => (c.id === convId ? { ...c, unread_count: 0 } : c))
      )
    } catch (err) {
      console.error('Failed to load thread detail', err)
    }
  }

  useEffect(() => {
    fetchConversations()
  }, [])

  useEffect(() => {
    if (selectedConvId) {
      fetchConversationDetail(selectedConvId)
      setAiReason(null)
    }
  }, [selectedConvId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputMessage.trim() || !selectedConvId) return

    setIsSending(true)
    try {
      const newMsg = await messageService.sendMessage(selectedConvId, inputMessage.trim())
      setMessages((prev) => [...prev, newMsg])
      setInputMessage('')
      setAiReason(null)
    } catch (err) {
      console.error('Failed to send message', err)
    } finally {
      setIsSending(false)
    }
  }

  const handleTriggerAiSuggestion = async (type: string) => {
    if (!selectedConvId) return
    setIsAiSuggesting(true)
    setAiReason(null)
    try {
      const res = await messageService.getAiSuggestion(selectedConvId, type)
      setInputMessage(res.suggestion)
      setAiReason(res.reason)
    } catch (err) {
      console.error('AI suggestion failed', err)
    } finally {
      setIsAiSuggesting(false)
    }
  }

  const filteredConversations = conversations.filter(
    (c) =>
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.counterparty_name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="flex h-[calc(100vh-8.5rem)] flex-col gap-4 overflow-hidden md:flex-row">
      {/* Left Sidebar: Threads List */}
      <div className="glass-card flex w-full flex-col rounded-2xl border border-sidebar-border md:w-80 lg:w-96 shrink-0 shadow-xl overflow-hidden">
        {/* Sidebar Header */}
        <div className="border-b border-sidebar-border p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-foreground text-lg flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-primary" /> Deal Room Inbox
            </h2>
            <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-semibold text-primary">
              {conversations.length} Active
            </span>
          </div>

          <div className="relative mt-3">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search negotiation threads..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-xs bg-background/50 border-sidebar-border"
            />
          </div>
        </div>

        {/* Threads List */}
        <div className="flex-1 overflow-y-auto divide-y divide-sidebar-border/50">
          {filteredConversations.length === 0 ? (
            <div className="p-8 text-center text-xs text-muted-foreground">
              No threads found matching "{searchQuery}"
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const isSelected = conv.id === selectedConvId
              const statusColor =
                conv.status === 'Terms Agreed'
                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                  : conv.status === 'Negotiating'
                  ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                  : 'bg-blue-500/15 text-blue-400 border-blue-500/30'

              return (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConvId(conv.id)}
                  className={cn(
                    'flex w-full flex-col gap-2 p-4 text-left transition-all hover:bg-muted/40',
                    isSelected && 'bg-primary/10 border-l-4 border-l-primary'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/20 font-bold text-primary text-sm">
                        {conv.counterparty_avatar || conv.counterparty_name[0]}
                      </div>
                      <div className="truncate">
                        <p className="font-bold text-foreground text-xs truncate">{conv.counterparty_name}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{conv.counterparty_role}</p>
                      </div>
                    </div>

                    {conv.unread_count > 0 && (
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                        {conv.unread_count}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-foreground/90 truncate">{conv.title}</span>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className={cn('rounded px-2 py-0.5 text-[9px] font-bold border uppercase', statusColor)}>
                      {conv.status}
                    </span>
                    {conv.deal_value && (
                      <span className="font-extrabold text-primary text-xs">
                        {conv.deal_value}
                      </span>
                    )}
                  </div>
                </button>
              )
            })
          )}
        </div>
      </div>

      {/* Center Main Pane: Active Chat Room */}
      <div className="glass-card flex flex-1 flex-col rounded-2xl border border-sidebar-border shadow-xl overflow-hidden">
        {activeConv ? (
          <>
            {/* Chat Room Header */}
            <div className="flex items-center justify-between border-b border-sidebar-border bg-muted/20 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/20 text-primary font-bold text-base">
                  {activeConv.counterparty_avatar || activeConv.counterparty_name[0]}
                </div>
                <div>
                  <h3 className="font-bold text-foreground text-base leading-tight flex items-center gap-2">
                    {activeConv.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Counterparty: <span className="font-semibold text-foreground">{activeConv.counterparty_name}</span> • {activeConv.counterparty_role}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {activeConv.deal_value && (
                  <div className="hidden sm:flex flex-col items-end mr-2">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground">Deal Volume Value</span>
                    <span className="text-base font-extrabold text-primary">{activeConv.deal_value}</span>
                  </div>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowDealTerms(!showDealTerms)}
                  className={cn(
                    'text-xs font-medium border-sidebar-border',
                    showDealTerms && 'bg-primary/10 border-primary text-primary font-semibold'
                  )}
                >
                  <FileText className="mr-1.5 h-3.5 w-3.5" /> Deal Terms {showDealTerms ? 'On' : 'Off'}
                </Button>
              </div>
            </div>

            {/* Chat Messages Stream */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.map((msg) => {
                const isMe = msg.sender_id === 'user_me'
                const isQuote = msg.message_type === 'quote'
                const isTerms = msg.message_type === 'terms'

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn('flex flex-col max-w-[80%]', isMe ? 'ml-auto items-end' : 'mr-auto items-start')}
                  >
                    <span className="text-[10px] text-muted-foreground mb-1 px-1">
                      {msg.sender_name} • {msg.sender_role}
                    </span>

                    <div
                      className={cn(
                        'rounded-2xl p-4 text-xs leading-relaxed shadow-md',
                        isMe
                          ? 'gradient-primary text-white rounded-tr-none'
                          : isQuote || isTerms
                          ? 'bg-sidebar border border-primary/40 text-foreground rounded-tl-none'
                          : 'bg-muted/60 border border-sidebar-border text-foreground rounded-tl-none'
                      )}
                    >
                      {isQuote && (
                        <div className="mb-2 flex items-center gap-1.5 font-bold text-primary text-xs pb-1.5 border-b border-primary/20">
                          <DollarSign className="h-3.5 w-3.5" /> Official Wholesale Price Quote
                        </div>
                      )}
                      {isTerms && (
                        <div className="mb-2 flex items-center gap-1.5 font-bold text-emerald-400 text-xs pb-1.5 border-b border-emerald-500/20">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Confirmed Deal Terms Memo
                        </div>
                      )}

                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </motion.div>
                )
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* AI Deal Assistant Negotiation Toolbar */}
            <div className="border-t border-sidebar-border/60 bg-muted/20 px-6 py-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-primary flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 animate-pulse" /> AI Negotiation Assistant — Smart Strategy Drafting:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isAiSuggesting}
                    onClick={() => handleTriggerAiSuggestion('discount')}
                    className="h-7 text-[11px] bg-background/60 hover:border-primary hover:text-primary"
                  >
                    Request 7% Discount
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isAiSuggesting}
                    onClick={() => handleTriggerAiSuggestion('expedite')}
                    className="h-7 text-[11px] bg-background/60 hover:border-primary hover:text-primary"
                  >
                    Expedite Shipping
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isAiSuggesting}
                    onClick={() => handleTriggerAiSuggestion('terms')}
                    className="h-7 text-[11px] bg-background/60 hover:border-primary hover:text-primary"
                  >
                    Draft Milestone Escrow
                  </Button>
                </div>
              </div>

              {aiReason && (
                <div className="mt-2 rounded-lg bg-primary/10 border border-primary/20 px-3 py-1.5 text-[11px] text-primary font-medium">
                  {aiReason}
                </div>
              )}
            </div>

            {/* Message Input Box */}
            <form onSubmit={handleSendMessage} className="border-t border-sidebar-border bg-sidebar p-4 flex gap-3">
              <Input
                placeholder="Type your message or use AI Strategy buttons above to draft proposals..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                disabled={isSending}
                className="bg-background/80 border-sidebar-border h-11 text-xs focus:border-primary"
              />
              <Button
                type="submit"
                disabled={isSending || !inputMessage.trim()}
                className="gradient-primary text-white h-11 px-6 font-semibold shadow-md shadow-primary/20 shrink-0"
              >
                {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </form>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-8">
            <MessageSquare className="h-12 w-12 text-muted-foreground/30 mb-3" />
            <h3 className="font-semibold text-foreground text-base">Select a deal room thread</h3>
            <p className="text-xs max-w-xs text-center mt-1">
              Choose an active negotiation thread from the inbox on the left to view messages and negotiate terms.
            </p>
          </div>
        )}
      </div>

      {/* Far Right Side Drawer: Deal Terms & Milestones */}
      <AnimatePresence>
        {activeConv && showDealTerms && activeConv.deal_terms && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 300, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="glass-card flex flex-col rounded-2xl border border-sidebar-border shadow-xl shrink-0 overflow-hidden"
          >
            <div className="border-b border-sidebar-border p-4 flex items-center justify-between">
              <h3 className="font-bold text-foreground text-sm flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-primary" /> Deal Memo Summary
              </h3>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
              <div className="rounded-xl bg-primary/5 border border-primary/20 p-3 space-y-1">
                <span className="text-[10px] uppercase font-bold text-primary block">Status Indicator</span>
                <span className="font-extrabold text-foreground text-sm">{activeConv.status}</span>
              </div>

              <div className="space-y-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block border-b border-sidebar-border pb-1">
                  Itemized Contract Terms:
                </span>

                {Object.entries(activeConv.deal_terms).map(([key, value]) => (
                  <div key={key} className="space-y-0.5">
                    <span className="text-muted-foreground capitalize text-[11px] block">{key.replace('_', ' ')}</span>
                    <span className="font-semibold text-foreground text-xs block">{value}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-sidebar-border/60">
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-[11px] text-emerald-400 space-y-1">
                  <span className="font-bold flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5" /> Escrow Protection Active
                  </span>
                  <p className="text-muted-foreground leading-relaxed">
                    Funds are secured in LeadForge AI smart escrow until delivery inspection criteria are satisfied.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
