const toasts = ref([])

export const useToast = () => {
  const showToast = (message, type = 'info') => {
    const id = Date.now()
    toasts.value.push({ id, message, type })
    
    setTimeout(() => {
      remove(id)
    }, 4000)
  }

  const remove = (id) => {
    toasts.value = toasts.value.filter(t => t.id !== id)
  }

  const clearAll = () => {
    toasts.value = []
  }

  return {
    toasts,
    showToast,
    remove,
    clearAll
  }
}
