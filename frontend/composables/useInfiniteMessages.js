export const useInfiniteMessages = (sessionId) => {
  const chatStore = useChatStore()
  const messages = ref([])
  const hasMore = ref(true)
  const isLoadingMore = ref(false)
  const page = ref(1)
  const limit = 20

  const loadMore = async (container) => {
    if (isLoadingMore.value || !hasMore.value) return

    isLoadingMore.value = true
    const previousHeight = container.scrollHeight

    try {
      const data = await useAuthFetch(`/chat/sessions/${sessionId}/messages?page=${page.value + 1}&limit=${limit}`)
      
      if (data.success) {
        if (data.data.length < limit) {
          hasMore.value = false
        }
        
        // Prepend messages
        messages.value = [...data.data, ...messages.value]
        page.value++

        // Maintain scroll position
        nextTick(() => {
          container.scrollTop = container.scrollHeight - previousHeight
        })
      }
    } catch (err) {
      console.error('Load more error:', err)
    } finally {
      isLoadingMore.value = false
    }
  }

  return {
    messages,
    hasMore,
    isLoadingMore,
    loadMore
  }
}
