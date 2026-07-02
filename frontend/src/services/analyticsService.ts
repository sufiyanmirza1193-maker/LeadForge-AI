import { apiGet } from '@/lib/api'

export interface KPISummary {
  total_pipeline_value: string
  pipeline_value_change: string
  verified_leads_harvested: number
  leads_change: string
  active_rfq_negotiations: number
  rfq_change: string
  creator_campaign_roi: string
  roi_change: string
}

export interface MonthlyChartPoint {
  month: string
  leads_generated: number
  rfq_quotes: number
  deal_volume: number
}

export interface ModuleBreakdownItem {
  module: string
  activity_percentage: number
  active_items: number
  color: string
}

export interface FunnelStageItem {
  stage: string
  count: number
  conversion_rate: string
}

export interface PipelineCharts {
  monthly_progression: MonthlyChartPoint[]
  module_breakdown: ModuleBreakdownItem[]
  conversion_funnel: FunnelStageItem[]
}

export interface AIMarketInsight {
  id: string
  category: string
  title: string
  summary: string
  impact_level: string
  timestamp: string
}

export const analyticsService = {
  async getSummary(): Promise<KPISummary> {
    return apiGet<KPISummary>('/analytics/summary')
  },

  async getCharts(): Promise<PipelineCharts> {
    return apiGet<PipelineCharts>('/analytics/pipeline-charts')
  },

  async getInsights(): Promise<AIMarketInsight[]> {
    return apiGet<AIMarketInsight[]>('/analytics/ai-market-insights')
  },
}
