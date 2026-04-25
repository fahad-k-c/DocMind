const isOpen = ref(false)
const title = ref('')
const message = ref('')
const confirmLabel = ref('Confirm')
const cancelLabel = ref('Cancel')
const danger = ref(false)
let resolvePromise = null

export const useConfirm = () => {
  const ask = (options) => {
    title.value = options.title || 'Are you sure?'
    message.value = options.message || ''
    confirmLabel.value = options.confirmLabel || 'Confirm'
    cancelLabel.value = options.cancelLabel || 'Cancel'
    danger.value = options.danger || false
    isOpen.value = true

    return new Promise((resolve) => {
      resolvePromise = resolve
    })
  }

  const confirm = () => {
    isOpen.value = false
    if (resolvePromise) resolvePromise(true)
  }

  const cancel = () => {
    isOpen.value = false
    if (resolvePromise) resolvePromise(false)
  }

  return {
    isOpen,
    title,
    message,
    confirmLabel,
    cancelLabel,
    danger,
    ask,
    confirm,
    cancel
  }
}
