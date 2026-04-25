<template>
  <div class="dashboard">
    <header class="dashboard-header">
      <div class="container">
        <h1 class="logo">DocMind</h1>
        <div class="user-menu" v-if="authStore.user">
          <div class="user-info">
            <span class="user-name">{{ authStore.user.fullName }}</span>
            <span class="user-email">{{ authStore.user.email }}</span>
          </div>
          <div class="avatar">{{ authStore.user.fullName.charAt(0) }}</div>
          <button @click="authStore.logout" class="btn-logout" title="Logout">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
          </button>
        </div>
      </div>
    </header>

    <main class="container">
      <section class="upload-section">
        <PdfUploadZone @file-selected="handleFileSelected" />
        
        <div v-if="activeUpload" class="active-upload">
          <PdfUploadProgress 
            :pdf-id="activeUpload.id"
            :filename="activeUpload.filename"
            :initial-status="uploadStatus"
            :initial-progress="uploadProgress"
            @ready="handleUploadComplete"
          />
        </div>
      </section>

      <section class="pdf-list-section">
        <div class="section-header">
          <h2>Your Documents</h2>
          <button @click="pdfStore.fetchPdfs" class="btn-refresh" :disabled="pdfStore.isLoading">
            <svg :class="{ 'spinning': pdfStore.isLoading }" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          </button>
        </div>

        <div v-if="pdfStore.isLoading && pdfStore.pdfs.length === 0" class="pdf-grid">
          <PdfCard v-for="i in 3" :key="i" loading />
        </div>

        <div v-else-if="pdfStore.pdfs.length > 0" class="pdf-grid">
          <PdfCard 
            v-for="pdf in pdfStore.pdfs" 
            :key="pdf.id" 
            :pdf="pdf" 
            @delete="handleDelete"
          />
        </div>

        <div v-else class="empty-state">
          <div class="empty-illustration">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
          </div>
          <h3>No documents yet</h3>
          <p>Upload your first PDF to start chatting with it.</p>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
definePageMeta({
  middleware: 'auth'
})

const authStore = useAuthStore()
const pdfStore = usePdfStore()
const { uploadPdf, deletePdf, progress: uploadProgress, status: uploadStatus } = usePdfUpload()

const activeUpload = ref(null)

const handleFileSelected = async (file) => {
  try {
    activeUpload.value = { filename: file.name, id: 'pending' }
    const pdf = await uploadPdf(file)
    activeUpload.value = pdf
  } catch (err) {
    console.error('Upload failed:', err)
  }
}

const handleUploadComplete = () => {
  setTimeout(() => {
    activeUpload.value = null
    pdfStore.fetchPdfs()
  }, 3000)
}

const handleDelete = async (id) => {
  try {
    await deletePdf(id)
  } catch (err) {
    alert('Failed to delete PDF')
  }
}

onMounted(() => {
  pdfStore.fetchPdfs()
})
</script>

<style scoped>
.dashboard {
  min-height: 100vh;
  background-color: #F9FAFB;
}

.dashboard-header {
  background: white;
  border-bottom: 1px solid #E5E7EB;
  padding: 1rem 0;
  position: sticky;
  top: 0;
  z-index: 10;
}

.container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

.dashboard-header .container {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  color: #2563EB;
  font-size: 1.5rem;
  font-weight: 800;
  margin: 0;
}

.user-menu {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.user-info {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.user-name {
  font-size: 0.875rem;
  font-weight: 600;
  color: #111827;
}

.user-email {
  font-size: 0.75rem;
  color: #6B7280;
}

.avatar {
  width: 2.5rem;
  height: 2.5rem;
  background-color: #DBEAFE;
  color: #1E40AF;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 1.125rem;
}

.btn-logout {
  padding: 0.5rem;
  color: #6B7280;
  border: none;
  background: transparent;
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.2s;
}

.btn-logout:hover {
  background-color: #F3F4F6;
  color: #111827;
}

.btn-logout svg {
  width: 1.5rem;
  height: 1.5rem;
}

.upload-section {
  margin: 2.5rem 0;
}

.active-upload {
  margin-top: 1.5rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

h2 {
  font-size: 1.25rem;
  font-weight: 700;
  color: #111827;
  margin: 0;
}

.btn-refresh {
  padding: 0.5rem;
  background: transparent;
  border: none;
  color: #6B7280;
  cursor: pointer;
  border-radius: 6px;
}

.btn-refresh:hover {
  background: #F3F4F6;
  color: #111827;
}

.btn-refresh svg {
  width: 1.25rem;
  height: 1.25rem;
}

.spinning {
  animation: spin 1s linear infinite;
}

.pdf-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 3rem;
}

.empty-state {
  text-align: center;
  padding: 5rem 0;
  background: white;
  border-radius: 12px;
  border: 1px solid #E5E7EB;
}

.empty-illustration svg {
  width: 4rem;
  height: 4rem;
  color: #D1D5DB;
  margin-bottom: 1.5rem;
}

.empty-state h3 {
  font-size: 1.125rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
}

.empty-state p {
  color: #6B7280;
  font-size: 0.875rem;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@media (max-width: 640px) {
  .user-info { display: none; }
  .pdf-grid { grid-template-columns: 1fr; }
}
</style>
