import { apiGet, apiPost } from '@/lib/api'

export interface Campaign {
  id: string
  brand_id: string
  title: string
  description: string
  budget: number
  timeline: string
  deliverables: string
  required_platforms: string
  target_audience?: string
  requirements?: string
  status: string
  created_at: string
  updated_at: string
  invitations_count: number
}

export interface CampaignCreateParams {
  title: string
  description: string
  budget: number
  timeline: string
  deliverables: string
  required_platforms: string
  target_audience?: string
  requirements?: string
  status?: string
}

export const campaignService = {
  async getCampaigns(): Promise<Campaign[]> {
    return apiGet<Campaign[]>('/campaigns')
  },

  async createCampaign(data: CampaignCreateParams): Promise<Campaign> {
    return apiPost<Campaign>('/campaigns', data)
  },

  async inviteCreator(campaignId: string, creatorId: string, proposedFee?: number, message?: string) {
    return apiPost(`/campaigns/${campaignId}/invite`, {
      creator_id: creatorId,
      proposed_fee: proposedFee,
      message,
    })
  },

  async respondInvitation(invitationId: string, status: 'accepted' | 'rejected') {
    return apiPost(`/campaigns/invitations/${invitationId}/respond`, { status })
  },
}
