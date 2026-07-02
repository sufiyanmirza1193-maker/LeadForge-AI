import { apiGet, apiPost } from '@/lib/api'

export interface ExportRecord {
  id: string
  user_id: string
  file_name: string
  file_format: string
  module_source: string
  row_count: number
  file_size_kb: number
  download_url?: string
  created_at: string
}

export interface ExportCreateParams {
  file_name: string
  file_format: string
  module_source: string
  row_count: number
  file_size_kb?: number
}

export const exportService = {
  async getExports(): Promise<ExportRecord[]> {
    return apiGet<ExportRecord[]>('/exports')
  },

  async createExport(data: ExportCreateParams): Promise<ExportRecord> {
    return apiPost<ExportRecord>('/exports', data)
  },
}
