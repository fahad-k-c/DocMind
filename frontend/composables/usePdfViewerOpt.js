import * as pdfjs from 'pdfjs-dist'

export const usePdfViewerOpt = (props, emit) => {
  const pdfDoc = ref(null)
  const totalPages = ref(0)
  const currentPage = ref(1)
  const zoom = ref(1.0)
  const renderTask = ref(null)
  const pageCache = new Map() // pageNum -> { canvas, width, height }
  const MAX_CACHE_SIZE = 10

  const loadPdf = async (url) => {
    const loadingTask = pdfjs.getDocument(url)
    pdfDoc.value = await loadingTask.promise
    totalPages.value = pdfDoc.value.numPages
    pageCache.clear()
  }

  const renderPage = async (pageNum, canvas) => {
    // 1. Cancel in-flight task
    if (renderTask.value) {
      renderTask.value.cancel()
    }

    // 2. Check cache
    if (pageCache.has(pageNum)) {
      const cached = pageCache.get(pageNum)
      copyToCanvas(cached, canvas)
      return
    }

    const page = await pdfDoc.value.getPage(pageNum)
    const viewport = page.getViewport({ scale: zoom.value * 2 }) // Render at 2x for quality
    
    const context = canvas.getContext('2d')
    canvas.height = viewport.height
    canvas.width = viewport.width

    renderTask.value = page.render({
      canvasContext: context,
      viewport: viewport
    })

    try {
      await renderTask.value.promise
      // 3. Cache result
      addToCache(pageNum, canvas)
    } catch (err) {
      if (err.name !== 'RenderingCancelledException') {
        console.error('Render error:', err)
      }
    }
  }

  const addToCache = (pageNum, canvas) => {
    if (pageCache.size >= MAX_CACHE_SIZE) {
      const firstKey = pageCache.keys().next().value
      pageCache.delete(firstKey)
    }
    
    // Create an offscreen-like copy for cache
    const cacheCanvas = document.createElement('canvas')
    cacheCanvas.width = canvas.width
    cacheCanvas.height = canvas.height
    cacheCanvas.getContext('2d').drawImage(canvas, 0, 0)
    
    pageCache.set(pageNum, {
      canvas: cacheCanvas,
      width: canvas.width,
      height: canvas.height
    })
  }

  const copyToCanvas = (cached, targetCanvas) => {
    targetCanvas.width = cached.width
    targetCanvas.height = cached.height
    targetCanvas.getContext('2d').drawImage(cached.canvas, 0, 0)
  }

  return {
    pdfDoc,
    totalPages,
    currentPage,
    zoom,
    loadPdf,
    renderPage
  }
}
