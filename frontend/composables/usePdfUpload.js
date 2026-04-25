export const usePdfUpload = () => {
  const config = useRuntimeConfig()
  const authStore = useAuthStore()
  const pdfStore = usePdfStore()
  
  const progress = ref(0)
  const status = ref('idle')
  const error = ref(null)

  const uploadPdf = (file) => {
    return new Promise((resolve, reject) => {
      const formData = new FormData()
      formData.append('pdf', file)

      const xhr = new XMLHttpRequest()
      status.value = 'uploading'
      progress.value = 0

      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable) {
          progress.value = Math.round((event.loaded / event.total) * 100)
        }
      })

      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          const response = JSON.parse(xhr.responseText)
          status.value = 'processing'
          pdfStore.addPdf(response.data.pdf)
          resolve(response.data.pdf)
        } else {
          const errorResponse = JSON.parse(xhr.responseText)
          error.value = errorResponse.error || 'Upload failed'
          status.value = 'error'
          reject(new Error(error.value))
        }
      })

      xhr.addEventListener('error', () => {
        error.value = 'Network error occurred'
        status.value = 'error'
        reject(new Error(error.value))
      })

      xhr.open('POST', `${config.public.apiBase}/pdfs/upload`)
      xhr.setRequestHeader('Authorization', `Bearer ${authStore.token}`)
      xhr.send(formData)
    })
  }

  const deletePdf = async (id) => {
    try {
      // Optimistic update
      const originalPdfs = [...pdfStore.pdfs]
      pdfStore.removePdf(id)
      
      const api = useApi()
      await api.delete(`/pdfs/${id}`)
    } catch (err) {
      // Rollback on error
      pdfStore.fetchPdfs()
      throw err
    }
  }

  return {
    uploadPdf,
    deletePdf,
    progress,
    status,
    error
  }
}
