import { apiGet, apiPost } from '@/lib/api'

export interface Project {
  id: string
  owner_id: string
  name: string
  description?: string
  category: string
  status: string
  created_at: string
  updated_at: string
  items_count: number
}

export interface ProjectCreateParams {
  name: string
  description?: string
  category?: string
}

export const projectService = {
  async getProjects(): Promise<Project[]> {
    return apiGet<Project[]>('/projects')
  },

  async createProject(data: ProjectCreateParams): Promise<Project> {
    return apiPost<Project>('/projects', data)
  },

  async addItemToProject(projectId: string, entityType: 'business' | 'supplier' | 'creator', entityId: string, notes?: string) {
    return apiPost(`/projects/${projectId}/items`, {
      entity_type: entityType,
      entity_id: entityId,
      notes,
    })
  },
}
