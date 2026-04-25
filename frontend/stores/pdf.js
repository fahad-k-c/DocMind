import { defineStore } from 'pinia'

export const usePdfStore = defineStore('pdf', {
  state: () => ({
    pdfs: [],
    isLoading: false,
    error: null
  }),

  actions: {
    async fetchPdfs() {
      this.isLoading = true
      try {
        const api = useApi()
        const data = await api.get('/pdfs')
        if (data.success) {
          this.pdfs = data.data
        }
      } catch (err) {
        this.error = err.error || 'Failed to fetch PDFs'
      } finally {
        this.isLoading = false
      }
    },

    addPdf(pdf) {
      this.pdfs.unshift(pdf)
    },

    updatePdfStatus(id, status) {
      const pdf = this.pdfs.find(p => p.id === id)
      if (pdf) {
        pdf.status = status
      }
    },

    removePdf(id) {
      this.pdfs = this.pdfs.filter(p => p.id !== id)
    }
  }
})
