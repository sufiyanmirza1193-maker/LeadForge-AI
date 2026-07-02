import { apiGet, apiPost } from '@/lib/api'

export interface AILog {
  id: string
  agent_name: string
  prompt_input: string
  output_result: string
  execution_time_ms: number
  created_at: string
}

export interface AgentExecuteParams {
  agent_type: 'lead_finder' | 'supplier_discovery' | 'creator_match' | 'outreach_copywriter' | 'industry_brief'
  prompt: string
  target_industry?: string
  tone?: string
}

export const aiService = {
  async getLogs(): Promise<AILog[]> {
    return apiGet<AILog[]>('/ai/logs')
  },

  async executeAgent(params: AgentExecuteParams): Promise<AILog> {
    return apiPost<AILog>('/ai/agents/execute', params)
  },
}
