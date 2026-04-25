export const usePdfNavigation = (containerRef) => {
  const currentPage = ref(1)
  const totalPages = ref(0)
  const zoom = ref(1.0)

  // Track visible page using IntersectionObserver
  let observer = null

  const setupObserver = () => {
    if (observer) observer.disconnect()

    observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const pageNum = parseInt(entry.target.getAttribute('data-page-number'))
          if (pageNum) currentPage.value = pageNum
        }
      })
    }, {
      root: containerRef.value,
      threshold: 0.5
    })

    const pages = containerRef.value?.querySelectorAll('.pdf-page-wrapper')
    pages?.forEach(page => observer.observe(page))
  }

  const goToPage = (pageNumber) => {
    const pageEl = containerRef.value?.querySelector(`[data-page-number="${pageNumber}"]`)
    if (pageEl) {
      pageEl.scrollIntoView({ behavior: 'smooth' })
      currentPage.value = pageNumber
    }
  }

  const goToHighlight = (highlight) => {
    goToPage(highlight.pageNumber)
    // Additional logic for scrolling to specific position within the page can be added here
  }

  onUnmounted(() => {
    if (observer) observer.disconnect()
  })

  return {
    currentPage,
    totalPages,
    zoom,
    goToPage,
    goToHighlight,
    setupObserver
  }
}
