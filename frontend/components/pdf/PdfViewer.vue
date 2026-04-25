<template>
  <div class="pdf-viewer-container">
    <div class="pdf-toolbar">
      <div class="toolbar-left">
        <button @click="showThumbnails = !showThumbnails" class="btn-icon" :class="{ active: showThumbnails }">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h7" /></svg>
        </button>
        <div class="page-nav">
          <button @click="prevPage" :disabled="currentPage <= 1">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7" /></svg>
          </button>
          <div class="page-input">
            <input type="number" v-model.number="jumpPage" @keyup.enter="handleJump" min="1" :max="totalPages" />
            <span>of {{ totalPages }}</span>
          </div>
          <button @click="nextPage" :disabled="currentPage >= totalPages">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>

      <div class="toolbar-center">
        <div class="zoom-controls">
          <button @click="zoomOut" :disabled="zoom <= 0.5">-</button>
          <select v-model="zoom">
            <option :value="0.5">50%</option>
            <option :value="0.75">75%</option>
            <option :value="1.0">100%</option>
            <option :value="1.25">125%</option>
            <option :value="1.5">150%</option>
          </select>
          <button @click="zoomIn" :disabled="zoom >= 2.0">+</button>
        </div>
      </div>
    </div>

    <div class="viewer-main">
      <div v-if="showThumbnails" class="thumbnail-sidebar">
        <div 
          v-for="p in totalPages" 
          :key="p" 
          class="thumb-item" 
          :class="{ active: currentPage === p }"
          @click="goToPage(p)"
        >
          <div class="thumb-placeholder">{{ p }}</div>
        </div>
      </div>

      <div class="pdf-viewport" ref="viewport" @scroll="handleScroll" @mouseup="handleTextSelect">
        <div class="pdf-pages-container" :style="{ transform: `scale(${zoom})`, transformOrigin: 'top center' }">
          <div 
            v-for="pageNum in totalPages" 
            :key="pageNum"
            class="pdf-page-wrapper"
            :data-page-number="pageNum"
            ref="pageRefs"
          >
            <canvas v-if="shouldRenderPage(pageNum)" :ref="el => setCanvasRef(el, pageNum)"></canvas>
            <div v-else class="page-placeholder" :style="pageSizeStyle">
              Loading Page {{ pageNum }}...
            </div>
            
            <HighlightLayer 
              v-if="shouldRenderPage(pageNum)"
              :highlights="highlights"
              :page-number="pageNum"
              :active-highlight-id="activeHighlightId"
              @highlight-click="$emit('highlight-click', $event)"
              @highlight-delete="$emit('highlight-delete', $event)"
            />
          </div>
        </div>
      </div>
    </div>

    <TextSelectionMenu 
      :show="showSelectionMenu"
      :position="selectionPosition"
      :selected-text="selectedText"
      @highlight="onHighlightSelect"
      @ask="onAskSelect"
      @copy="showSelectionMenu = false"
    />
  </div>
</template>

<script setup>
import * as pdfjs from 'pdfjs-dist'
import HighlightLayer from './HighlightLayer.vue'
import TextSelectionMenu from './TextSelectionMenu.vue'

// Set worker source
if (import.meta.client) {
  pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`
}

const props = defineProps({
  pdfUrl: { type: String, required: true },
  highlights: { type: Array, default: () => [] },
  activeHighlightId: { type: String, default: null }
})

const emit = defineEmits(['page-change', 'highlight-click', 'highlight-delete', 'create-highlight', 'ask-about'])

const viewport = ref(null)
const { currentPage, totalPages, zoom, goToPage, setupObserver } = usePdfNavigation(viewport)
const jumpPage = ref(1)
const showThumbnails = ref(false)
const pdfDoc = ref(null)
const canvasRefs = ref({})
const pageRefs = ref([])
const renderedPages = ref(new Set())

// Selection state
const showSelectionMenu = ref(false)
const selectionPosition = ref({ x: 0, y: 0 })
const selectedText = ref('')
const lastSelectionRange = ref(null)

const setCanvasRef = (el, pageNum) => {
  if (el) canvasRefs.value[pageNum] = el
}

const pageSizeStyle = computed(() => ({
  width: '600px', // Standardized width
  height: '842px' // A4 ratio
}))

const loadPdf = async () => {
  try {
    const loadingTask = pdfjs.getDocument(props.pdfUrl)
    pdfDoc.value = await loadingTask.promise
    totalPages.value = pdfDoc.value.numPages
    nextTick(() => {
      setupObserver()
      renderVisiblePages()
    })
  } catch (err) {
    console.error('Error loading PDF:', err)
  }
}

const renderPage = async (pageNum) => {
  if (!pdfDoc.value || renderedPages.value.has(pageNum)) return
  
  const page = await pdfDoc.value.getPage(pageNum)
  const canvas = canvasRefs.value[pageNum]
  if (!canvas) return

  const context = canvas.getContext('2d')
  const viewport = page.getViewport({ scale: 2.0 }) // Render at 2x for clarity
  
  canvas.height = viewport.height
  canvas.width = viewport.width
  canvas.style.width = '100%'
  canvas.style.height = 'auto'

  await page.render({ canvasContext: context, viewport }).promise
  renderedPages.value.add(pageNum)
}

const shouldRenderPage = (pageNum) => {
  return Math.abs(pageNum - currentPage.value) <= 2
}

const renderVisiblePages = () => {
  for (let i = 1; i <= totalPages.value; i++) {
    if (shouldRenderPage(i)) {
      nextTick(() => renderPage(i))
    }
  }
}

const handleScroll = () => {
  renderVisiblePages()
  emit('page-change', currentPage.value)
}

const zoomIn = () => { zoom.value = Math.min(zoom.value + 0.25, 2.0) }
const zoomOut = () => { zoom.value = Math.max(zoom.value - 0.25, 0.5) }

const handleJump = () => {
  if (jumpPage.value >= 1 && jumpPage.value <= totalPages.value) {
    goToPage(jumpPage.value)
  }
}

const handleTextSelect = (e) => {
  const selection = window.getSelection()
  const text = selection.toString().trim()
  
  if (text) {
    const range = selection.getRangeAt(0)
    const rect = range.getBoundingClientRect()
    lastSelectionRange.value = range
    selectedText.value = text
    selectionPosition.value = { x: rect.left + rect.width / 2, y: rect.top }
    showSelectionMenu.value = true
  } else {
    showSelectionMenu.value = false
  }
}

const onHighlightSelect = () => {
  if (!lastSelectionRange.value) return
  
  // Calculate relative position within the page for the highlight
  const rect = lastSelectionRange.value.getBoundingClientRect()
  const pageEl = lastSelectionRange.value.startContainer.parentElement.closest('.pdf-page-wrapper')
  
  if (pageEl) {
    const pageRect = pageEl.getBoundingClientRect()
    const pageNum = parseInt(pageEl.getAttribute('data-page-number'))
    
    const position = {
      x: ((rect.left - pageRect.left) / pageRect.width) * 100,
      y: ((rect.top - pageRect.top) / pageRect.height) * 100,
      width: (rect.width / pageRect.width) * 100,
      height: (rect.height / pageRect.height) * 100
    }

    emit('create-highlight', {
      pageNumber: pageNum,
      position,
      content: selectedText.value
    })
  }
  
  showSelectionMenu.value = false
  window.getSelection().removeAllRanges()
}

const onAskSelect = () => {
  emit('ask-about', selectedText.value)
  showSelectionMenu.value = false
  window.getSelection().removeAllRanges()
}

onMounted(() => {
  loadPdf()
  window.addEventListener('keydown', handleKeydown)
})

const handleKeydown = (e) => {
  if (e.key === 'ArrowRight') nextPage()
  if (e.key === 'ArrowLeft') prevPage()
}

const nextPage = () => goToPage(currentPage.value + 1)
const prevPage = () => goToPage(currentPage.value - 1)

watch(() => props.pdfUrl, loadPdf)
watch(currentPage, (val) => { jumpPage.value = val })
</script>

<style scoped>
.pdf-viewer-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #E5E7EB;
  position: relative;
  overflow: hidden;
}

.pdf-toolbar {
  height: 48px;
  background: white;
  border-bottom: 1px solid #D1D5DB;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 1rem;
  z-index: 20;
}

.toolbar-left, .toolbar-center {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.page-nav {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.page-input {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: #374151;
}

.page-input input {
  width: 40px;
  text-align: center;
  border: 1px solid #D1D5DB;
  border-radius: 4px;
  padding: 0.25rem;
}

.btn-icon {
  padding: 0.5rem;
  border-radius: 4px;
  border: none;
  background: transparent;
  cursor: pointer;
  color: #4B5563;
}

.btn-icon:hover { background: #F3F4F6; }
.btn-icon.active { color: #2563EB; background: #EBF2FF; }

.btn-icon svg { width: 1.25rem; height: 1.25rem; }

.viewer-main {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.thumbnail-sidebar {
  width: 180px;
  background: #F3F4F6;
  border-right: 1px solid #D1D5DB;
  overflow-y: auto;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.thumb-item {
  cursor: pointer;
  border: 2px solid transparent;
  padding: 2px;
}

.thumb-item.active { border-color: #2563EB; }

.thumb-placeholder {
  aspect-ratio: 1/1.4;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  color: #9CA3AF;
  box-shadow: 0 1px 2px rgba(0,0,0,0.1);
}

.pdf-viewport {
  flex: 1;
  overflow: auto;
  padding: 2rem;
  display: flex;
  justify-content: center;
  scroll-behavior: smooth;
}

.pdf-pages-container {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  align-items: center;
}

.pdf-page-wrapper {
  background: white;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  position: relative;
  width: 600px;
}

canvas {
  display: block;
}

.page-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #F9FAFB;
  color: #9CA3AF;
}

.zoom-controls {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: #F3F4F6;
  padding: 0.25rem;
  border-radius: 6px;
}

.zoom-controls button {
  background: white;
  border: 1px solid #D1D5DB;
  border-radius: 4px;
  width: 24px;
  height: 24px;
  cursor: pointer;
}

.zoom-controls select {
  border: none;
  background: transparent;
  font-size: 0.875rem;
}
</style>
