import { apiGet } from '@/lib/api'
import type { Business, BusinessSearchParams, PaginatedResponse } from '@/types'

export const businessService = {
  async searchLeads(params: BusinessSearchParams): Promise<PaginatedResponse<Business>> {
    return apiGet<PaginatedResponse<Business>>('/businesses/search', { ...params })
  },

  async getLeadDetails(businessId: string): Promise<Business> {
    return apiGet<Business>(`/businesses/${businessId}`)
  },

  async exportLeads(params: {
    business_ids?: string[]
    keyword?: string
    location?: string
    industry?: string
    min_score?: number
    format?: 'csv' | 'excel' | 'sheets'
  }): Promise<Blob> {
    // For blob download, we use axios directly via fetch or api instance
    const token = localStorage.getItem('leadforge-access-token')
    const response = await fetch('/api/businesses/export', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        business_ids: params.business_ids || [],
        keyword: params.keyword || null,
        location: params.location || null,
        industry: params.industry || null,
        min_score: params.min_score || 0,
        format: params.format || 'csv',
      }),
    })

    if (!response.ok) {
      throw new Error('Failed to export leads')
    }

    return response.blob()
  },
}
