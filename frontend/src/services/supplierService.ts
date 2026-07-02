import { apiGet, apiPost } from '@/lib/api'
import type { Supplier, SupplierSearchParams, PaginatedResponse, InquiryCreatePayload } from '@/types'

export const supplierService = {
  async searchSuppliers(params: SupplierSearchParams): Promise<PaginatedResponse<Supplier>> {
    return apiGet<PaginatedResponse<Supplier>>('/suppliers/search', { ...params })
  },

  async getSupplierDetails(supplierId: string): Promise<Supplier> {
    return apiGet<Supplier>(`/suppliers/${supplierId}`)
  },

  async submitRfqInquiry(payload: InquiryCreatePayload): Promise<unknown> {
    return apiPost('/suppliers/inquiry', payload)
  },
}
