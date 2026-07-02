import { apiGet, apiPost } from '@/lib/api'
import type { Creator, CreatorSearchParams, PaginatedResponse, CollaborationCreatePayload } from '@/types'

export const creatorService = {
  async searchCreators(params: CreatorSearchParams): Promise<PaginatedResponse<Creator>> {
    return apiGet<PaginatedResponse<Creator>>('/creators/search', { ...params })
  },

  async getCreatorDetails(creatorId: string): Promise<Creator> {
    return apiGet<Creator>(`/creators/${creatorId}`)
  },

  async submitCollaborationPitch(payload: CollaborationCreatePayload): Promise<unknown> {
    return apiPost('/creators/collaborate', payload)
  },
}
