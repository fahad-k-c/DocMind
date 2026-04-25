import { defineStore } from 'pinia'

export const useChatStore = defineStore('chat', {
  state: () => ({
    currentSessionId: null,
    messages: [],
    sessions: [],
    isStreaming: false,
    streamingMessage: '',
    isLoadingSessions: false,
    isLoadingMessages: false,
    error: null
  }),

  actions: {
    async loadSessions(pdfId = null) {
      this.isLoadingSessions = true
      try {
        const api = useApi()
        const url = pdfId ? `/chat/sessions?pdfId=${pdfId}` : '/chat/sessions'
        const data = await api.get(url)
        if (data.success) {
          this.sessions = data.data
        }
      } catch (err) {
        console.error('Failed to load sessions:', err)
      } finally {
        this.isLoadingSessions = false
      }
    },

    async loadSession(sessionId) {
      this.isLoadingMessages = true
      this.currentSessionId = sessionId
      this.messages = []
      try {
        const api = useApi()
        const data = await api.get(`/chat/sessions/${sessionId}/messages`)
        if (data.success) {
          this.messages = data.data
        }
      } catch (err) {
        this.error = 'Failed to load messages'
        console.error(err)
      } finally {
        this.isLoadingMessages = false
      }
    },

    async sendMessage(pdfId, question) {
      if (this.isStreaming) return

      this.isStreaming = true
      this.streamingMessage = ''
      this.error = null

      // Optimistically add user message
      const userMessage = {
        id: Date.now().toString(),
        role: 'user',
        content: question,
        createdAt: new Date().toISOString()
      }
      this.messages.push(userMessage)

      const config = useRuntimeConfig()
      const { streamResponse, cleanup } = useSSE()

      try {
        await streamResponse(
          `${config.public.apiBase}/chat/ask`,
          {
            pdfId,
            question,
            sessionId: this.currentSessionId
          },
          (token) => {
            this.streamingMessage += token
          },
          (data) => {
            // Finalize streaming message
            const assistantMessage = {
              id: data.messageId,
              role: 'assistant',
              content: this.streamingMessage,
              citations: data.citations,
              createdAt: new Date().toISOString()
            }
            this.messages.push(assistantMessage)
            this.streamingMessage = ''
            this.isStreaming = false
            
            // If new session was created, update state and reload sessions
            if (!this.currentSessionId && data.sessionId) {
              this.currentSessionId = data.sessionId
              this.loadSessions(pdfId)
            }
          },
          (err) => {
            this.error = err.message || 'Stream connection failed'
            this.isStreaming = false
          }
        )
      } catch (err) {
        this.error = err.message || 'Failed to send message'
        this.isStreaming = false
      }

      return { cleanup }
    },

    async deleteSession(sessionId) {
      try {
        const api = useApi()
        await api.delete(`/chat/sessions/${sessionId}`)
        this.sessions = this.sessions.filter(s => s.id !== sessionId)
        if (this.currentSessionId === sessionId) {
          this.currentSessionId = null
          this.messages = []
        }
      } catch (err) {
        console.error('Failed to delete session:', err)
      }
    },

    resetChat() {
      this.currentSessionId = null
      this.messages = []
      this.streamingMessage = ''
      this.isStreaming = false
    }
  }
})
