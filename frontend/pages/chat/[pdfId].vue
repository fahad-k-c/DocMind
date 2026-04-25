<template>
  <div class="chat-page" :class="{ 'sidebar-collapsed': isSidebarCollapsed }">
    <AppHeader :filename="pdf?.filename" />

    <div class="main-layout">
      <!-- Left Sidebar -->
      <aside class="left-sidebar" :class="{ 'collapsed': isSidebarCollapsed }">
        <div class="sidebar-section">
          <div class="section-header">
            <span v-if="!isSidebarCollapsed">My PDFs</span>
            <button @click="isSidebarCollapsed = !isSidebarCollapsed" class="btn-toggle">
              <svg v-if="isSidebarCollapsed" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M13 5l7 7-7 7M5 5l7 7-7 7" /></svg>
              <svg v-else fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M11 19l-7-7 7-7m8 14l-7-7 7-7" /></svg>
            </button>
          </div>
          
          <div class="pdf-list">
            <NuxtLink 
              v-for="p in pdfStore.pdfs" 
              :key="p.id"
              :to="`/chat/${p.id}`"
              class="pdf-item"
              :class="{ active: p.id === pdfId }"
              :title="p.filename"
            >
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              <span v-if="!isSidebarCollapsed">{{ p.filename }}</span>
            </NuxtLink>
          </div>
        </div>

        <div class="sidebar-divider"></div>

        <div class="sidebar-section chat-history">
          <ChatSidebar 
            :sessions="chatStore.sessions"
            :current-session-id="chatStore.currentSessionId"
            :is-loading="chatStore.isLoadingSessions"
            @session-select="handleSessionSelect"
            @new-chat="handleNewChat"
            @session-delete="handleSessionDelete"
          />
        </div>
      </aside>

      <!-- Center & Right Panels -->
      <div class="content-wrapper">
        <ResizablePanel 
          storage-key="chat-panel-width"
          :default-width="400"
          :min-width="300"
          :max-width="600"
        >
          <template #left>
            <div class="viewer-container">
              <PdfViewer 
                v-if="pdf?.view_url"
                ref="pdfViewerRef"
                :pdf-url="pdf.view_url"
                :highlights="highlightStore.highlights"
                :active-highlight-id="highlightStore.activeHighlightId"
                @page-change="currentPage = $event"
                @highlight-click="handleHighlightClick"
                @create-highlight="handleCreateHighlight"
                @ask-about="handleAskAbout"
              />
              <div v-else class="viewer-loading">
                <div class="spinner"></div>
                <p>Loading document...</p>
              </div>
            </div>
          </template>

          <template #right>
            <div class="chat-container">
              <ChatPanel 
                :messages="chatStore.messages"
                :streaming-message="chatStore.streamingMessage"
                @cite-click="handleCitationClick"
              />
              <ChatInput 
                :is-streaming="chatStore.isStreaming"
                @send="handleSendMessage"
              />
            </div>
          </template>
        </ResizablePanel>
      </div>
    </div>

    <!-- Mobile Navigation -->
    <nav class="mobile-nav">
      <button :class="{ active: mobileView === 'pdf' }" @click="mobileView = 'pdf'">PDF</button>
      <button :class="{ active: mobileView === 'chat' }" @click="mobileView = 'chat'">Chat</button>
    </nav>
  </div>
</template>

<script setup>
import AppHeader from '~/components/layout/AppHeader.vue'
import ResizablePanel from '~/components/layout/ResizablePanel.vue'
import PdfViewer from '~/components/pdf/PdfViewer.vue'
import ChatPanel from '~/components/chat/ChatPanel.vue'
import ChatInput from '~/components/chat/ChatInput.vue'
import ChatSidebar from '~/components/chat/ChatSidebar.vue'

definePageMeta({
  middleware: 'auth'
})

const route = useRoute()
const pdfId = computed(() => route.params.pdfId)

const pdfStore = usePdfStore()
const chatStore = useChatStore()
const highlightStore = useHighlightStore()

const pdf = ref(null)
const isSidebarCollapsed = ref(false)
const mobileView = ref('pdf') // 'pdf' or 'chat'
const pdfViewerRef = ref(null)
const currentPage = ref(1)

const loadPageData = async () => {
  try {
    // Load PDF details
    const data = await useAuthFetch(`/pdfs/${pdfId.value}`)
    if (data.success) {
      pdf.value = data.data
    }
    
    // Load related data
    await Promise.all([
      pdfStore.fetchPdfs(),
      chatStore.loadSessions(pdfId.value),
      highlightStore.fetchHighlights(pdfId.value)
    ])
  } catch (err) {
    console.error('Failed to load chat page data:', err)
  }
}

const handleSendMessage = async (question) => {
  await chatStore.sendMessage(pdfId.value, question)
}

const handleSessionSelect = (sessionId) => {
  chatStore.loadSession(sessionId)
}

const handleNewChat = () => {
  chatStore.resetChat()
}

const handleSessionDelete = (sessionId) => {
  chatStore.deleteSession(sessionId)
}

const handleCitationClick = (cite) => {
  pdfViewerRef.value?.goToPage(cite.page_number)
  highlightStore.setActiveHighlight(cite.chunk_id)
}

const handleHighlightClick = (hl) => {
  highlightStore.setActiveHighlight(hl.id)
}

const handleCreateHighlight = async (hlData) => {
  await highlightStore.createHighlight({
    pdfId: pdfId.value,
    ...hlData
  })
}

const handleAskAbout = (text) => {
  // Logic to pre-fill chat input can be added here
  // For now, we'll just log it
  console.log('Ask about:', text)
}

onMounted(() => {
  loadPageData()
})

watch(pdfId, () => {
  loadPageData()
  chatStore.resetChat()
})
</script>

<style scoped>
.chat-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background: white;
}

.main-layout {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.left-sidebar {
  width: 240px;
  background: #F9FAFB;
  border-right: 1px solid #E5E7EB;
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease;
  flex-shrink: 0;
}

.left-sidebar.collapsed {
  width: 64px;
}

.sidebar-section {
  padding: 1rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: #6B7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.collapsed .section-header {
  justify-content: center;
}

.btn-toggle {
  background: transparent;
  border: none;
  color: #9CA3AF;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
}

.btn-toggle:hover {
  background: #F3F4F6;
  color: #374151;
}

.btn-toggle svg {
  width: 1.25rem;
  height: 1.25rem;
}

.pdf-list {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.pdf-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 0.75rem;
  border-radius: 8px;
  color: #4B5563;
  text-decoration: none;
  font-size: 0.875rem;
  transition: all 0.2s;
  overflow: hidden;
}

.pdf-item:hover {
  background: #F3F4F6;
  color: #111827;
}

.pdf-item.active {
  background: #EBF2FF;
  color: #2563EB;
  font-weight: 600;
}

.pdf-item svg {
  width: 1.25rem;
  height: 1.25rem;
  flex-shrink: 0;
}

.pdf-item span {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sidebar-divider {
  height: 1px;
  background: #E5E7EB;
  margin: 0 1rem;
}

.chat-history {
  flex: 1;
  overflow: hidden;
  padding: 0;
}

.content-wrapper {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.viewer-container {
  height: 100%;
  width: 100%;
  background: #E5E7EB;
  display: flex;
  align-items: center;
  justify-content: center;
}

.viewer-loading {
  text-align: center;
  color: #6B7280;
}

.spinner {
  width: 2.5rem;
  height: 2.5rem;
  border: 3px solid #D1D5DB;
  border-top-color: #2563EB;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

.chat-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: white;
}

.mobile-nav {
  display: none;
  height: 56px;
  background: white;
  border-top: 1px solid #E5E7EB;
  padding: 0.5rem;
  gap: 0.5rem;
}

.mobile-nav button {
  flex: 1;
  border: none;
  background: #F3F4F6;
  border-radius: 8px;
  font-weight: 600;
  color: #6B7280;
}

.mobile-nav button.active {
  background: #EBF2FF;
  color: #2563EB;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 1200px) {
  .left-sidebar {
    position: fixed;
    left: 0;
    top: 60px;
    bottom: 0;
    z-index: 40;
    transform: translateX(-100%);
  }
  
  .left-sidebar.open {
    transform: translateX(0);
    box-shadow: 10px 0 15px -3px rgba(0, 0, 0, 0.1);
  }
}

@media (max-width: 768px) {
  .mobile-nav { display: flex; }
  
  .content-wrapper {
    flex-direction: column;
  }
  
  .resizable-container {
    flex-direction: column;
  }
  
  .panel-left, .panel-right {
    width: 100% !important;
    height: 100% !important;
  }
  
  .chat-page:not(.mobile-view-chat) .panel-right { display: none; }
  .chat-page.mobile-view-chat .panel-left { display: none; }
}
</style>
