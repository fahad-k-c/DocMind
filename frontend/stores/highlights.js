import { defineStore } from 'pinia'

export const useHighlightStore = defineStore('highlights', {
  state: () => ({
    highlights: [],
    activeHighlightId: null,
    isLoading: false,
    error: null
  }),

  actions: {
    async fetchHighlights(pdfId) {
      this.isLoading = true
      try {
        const api = useApi()
        const data = await api.get(`/highlights/${pdfId}`)
        if (data.success) {
          this.highlights = data.data
        }
      } catch (err) {
        console.error('Failed to fetch highlights:', err)
        this.error = 'Failed to load highlights'
      } finally {
        this.isLoading = false
      }
    },

    async createHighlight(payload) {
      try {
        const api = useApi()
        const data = await api.post(`/highlights/${payload.pdfId}`, payload)
        if (data.success) {
          this.highlights.push(data.data)
          return data.data
        }
      } catch (err) {
        console.error('Failed to create highlight:', err)
        throw err
      }
    },

    async updateHighlight(id, payload) {
      try {
        const api = useApi()
        const data = await api.put(`/highlights/${id}`, payload)
        if (data.success) {
          const index = this.highlights.findIndex(h => h.id === id)
          if (index !== -1) {
            this.highlights[index] = { ...this.highlights[index], ...data.data }
          }
        }
      } catch (err) {
        console.error('Failed to update highlight:', err)
        throw err
      }
    },

    async deleteHighlight(id) {
      try {
        const api = useApi()
        await api.delete(`/highlights/${id}`)
        this.highlights = this.highlights.filter(h => h.id !== id)
        if (this.activeHighlightId === id) {
          this.activeHighlightId = null
        }
      } catch (err) {
        console.error('Failed to delete highlight:', err)
        throw err
      }
    },

    setActiveHighlight(id) {
      this.activeHighlightId = id
    }
  }
})
