import { apiGet, apiPost } from '@/lib/api'
import type { Conversation, ConversationDetail, Message } from '@/types'

export const messageService = {
  async getConversations(): Promise<Conversation[]> {
    return apiGet<Conversation[]>('/messages/conversations')
  },

  async getConversationDetail(convId: string): Promise<ConversationDetail> {
    return apiGet<ConversationDetail>(`/messages/conversations/${convId}`)
  },

  async sendMessage(convId: string, content: string, messageType = 'text'): Promise<Message> {
    return apiPost<Message>(`/messages/conversations/${convId}/messages`, {
      content,
      message_type: messageType,
    })
  },

  async getAiSuggestion(convId: string, suggestionType: string): Promise<{ suggestion: string; reason: string }> {
    return apiPost<{ suggestion: string; reason: string }>(`/messages/conversations/${convId}/ai-suggest`, {
      suggestion_type: suggestionType,
    })
  },
}
