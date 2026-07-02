/* ============================================================
   LeadForge AI — Core Type Definitions
   ============================================================ */

// ─── User & Authentication ───────────────────────────────────

export type UserRole = 'admin' | 'business' | 'supplier' | 'creator'

export interface User {
  id: string
  email: string
  username: string
  full_name: string
  role: UserRole
  avatar_url?: string
  is_active: boolean
  is_verified: boolean
  created_at: string
  updated_at: string
}

export interface AuthTokens {
  access_token: string
  refresh_token: string
  token_type: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  username: string
  password: string
  full_name: string
  role: UserRole
}

// ─── API Response Types ──────────────────────────────────────

export interface ApiResponse<T> {
  data: T
  message?: string
  success: boolean
}

export interface ApiError {
  detail: string
  status_code: number
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

// ─── Business Finder ─────────────────────────────────────────

export interface SocialLinks {
  linkedin?: string
  instagram?: string
  x?: string
  facebook?: string
  threads?: string
}

export interface Business {
  id: string
  company_name: string
  industry: string
  category?: string
  description?: string
  website?: string
  public_email?: string
  public_phone?: string
  address?: string
  city: string
  state?: string
  country: string
  founder_name?: string
  founder_role?: string
  employee_count?: string
  estimated_revenue?: string
  rating: number
  review_count: number
  is_verified: boolean
  social_links?: SocialLinks
  lead_score: number
  score_breakdown?: string[]
  created_at: string
  updated_at: string
}

export interface BusinessSearchParams {
  keyword?: string
  location?: string
  industry?: string
  min_score?: number
  page?: number
  page_size?: number
}

// ─── Supplier Finder ─────────────────────────────────────────

export interface TopProduct {
  name: string
  price: string
}

export interface Supplier {
  id: string
  company_name: string
  contact_name?: string
  contact_role?: string
  email: string
  phone?: string
  website?: string
  address?: string
  city: string
  country: string
  category: string
  categories?: string[]
  min_order_quantity: number
  price_tier: string
  lead_time: string
  sample_policy?: string
  certifications?: string[]
  description?: string
  top_products?: { name: string; price: string }[]
  rating: number
  review_count: number
  is_verified: boolean
  created_at: string
  updated_at: string
}

export interface SupplierSearchParams {
  keyword?: string
  category?: string
  location?: string
  max_moq?: number
  verified_only?: boolean
  page?: number
  page_size?: number
}

export interface InquiryCreatePayload {
  supplier_id: string
  product_name: string
  target_quantity: number
  target_price_per_unit?: string
  required_delivery_date?: string
  shipping_destination: string
  notes?: string
}

// ─── Creator Hub ─────────────────────────────────────────────

export interface RateCardItem {
  deliverable: string
  price: string
}

export interface Creator {
  id: string
  display_name: string
  handle: string
  platform: string
  follower_count: number
  engagement_rate: number
  niche: string
  categories?: string[]
  bio?: string
  location?: string
  email: string
  profile_url?: string
  audience_demographics?: {
    top_regions?: string[]
    age_split?: string
    audience_type?: string
  }
  rate_card?: RateCardItem[]
  rating: number
  completed_campaigns: number
  is_verified: boolean
  created_at: string
  updated_at: string
}

export interface CreatorSearchParams {
  keyword?: string
  platform?: string
  niche?: string
  min_followers?: number
  min_engagement?: number
  verified_only?: boolean
  page?: number
  page_size?: number
}

export interface CollaborationCreatePayload {
  creator_id: string
  campaign_title: string
  deliverable_type: string
  proposed_budget?: string
  deadline?: string
  pitch_message?: string
}

// ─── Messaging ───────────────────────────────────────────────

export interface Message {
  id: string
  conversation_id: string
  sender_id: string
  sender_name: string
  sender_role: string
  content: string
  message_type: string
  metadata_json?: Record<string, unknown>
  created_at: string
}

export interface Conversation {
  id: string
  title: string
  counterparty_name: string
  counterparty_role: string
  counterparty_avatar: string
  entity_type: string
  entity_id?: string
  deal_value?: string
  status: string
  unread_count: number
  deal_terms?: Record<string, string>
  last_message?: string
  last_message_at: string
  created_at: string
}

export interface ConversationDetail {
  conversation: Conversation
  messages: Message[]
}

// ─── Dashboard & Analytics ───────────────────────────────────

export interface DashboardStats {
  total_searches: number
  total_leads: number
  total_messages: number
  total_campaigns: number
  leads_this_week: number
  messages_this_week: number
}

export interface ActivityItem {
  id: string
  type: 'search' | 'lead_saved' | 'message_sent' | 'campaign_created' | 'export'
  title: string
  description: string
  timestamp: string
}

// ─── Navigation ──────────────────────────────────────────────

export interface NavItem {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string | number
  roles?: UserRole[]
}

export interface NavSection {
  title: string
  items: NavItem[]
}
