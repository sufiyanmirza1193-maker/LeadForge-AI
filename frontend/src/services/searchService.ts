import { apiGet, apiPost, apiDelete } from '@/lib/api'

export interface DiscoveredWebsite {
  id: string
  search_job_id: string
  domain: string
  website_url: string
  source: string
  status: string
  attempts: number
  last_processed_at?: string
  created_at: string
  updated_at: string
}

export interface SearchJob {
  id: string
  user_id: string
  keyword: string
  location: string
  search_type: string
  status: 'created' | 'queued' | 'discovering' | 'processing' | 'completed' | 'failed' | 'cancelled'
  progress: number
  total_websites: number
  processed_websites: number
  failed_websites: number
  created_at: string
  started_at?: string
  finished_at?: string
  updated_at: string
  discovered_websites: DiscoveredWebsite[]
}

export interface PaginatedSearchHistory {
  items: SearchJob[]
  total: number
  page: number
  page_size: number
}

export const searchService = {
  async createSearchJob(params: { keyword: string; location: string; search_type?: string }): Promise<SearchJob> {
    return apiPost<SearchJob>('/search', params)
  },

  async getSearchStatus(jobId: string): Promise<SearchJob> {
    return apiGet<SearchJob>(`/search/${jobId}`)
  },

  async getSearchHistory(page = 1, pageSize = 20): Promise<PaginatedSearchHistory> {
    return apiGet<PaginatedSearchHistory>(`/search/history?page=${page}&page_size=${pageSize}`)
  },

  async deleteSearchJob(jobId: string): Promise<void> {
    return apiDelete<void>(`/search/${jobId}`)
  },
}
