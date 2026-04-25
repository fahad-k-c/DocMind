<template>
  <div class="progress-card">
    <div class="progress-info">
      <span class="filename">{{ filename }}</span>
      <span class="status-text" :class="statusClass">{{ statusLabel }}</span>
    </div>

    <div class="progress-bar-container">
      <div 
        class="progress-bar" 
        :class="{ 'is-processing': currentStatus === 'processing', 'is-error': currentStatus === 'error' }"
        :style="{ width: displayProgress + '%' }"
      ></div>
    </div>

    <p v-if="currentStatus === 'processing'" class="processing-detail">
      Extracting text & generating embeddings...
    </p>
    
    <div v-if="currentStatus === 'ready'" class="ready-state">
      <svg class="check-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
      </svg>
      <span>Ready to chat!</span>
    </div>

    <div v-if="currentStatus === 'error'" class="error-state">
      <svg class="error-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
      </svg>
      <span>Processing failed. Try again.</span>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  pdfId: string
  filename: string
  initialStatus: string
  initialProgress: number
}>()

const emit = defineEmits(['ready'])

const currentStatus = ref(props.initialStatus)
const displayProgress = ref(props.initialProgress)
let pollInterval: any = null

const statusLabel = computed(() => {
  switch (currentStatus.value) {
    case 'uploading': return `Uploading ${displayProgress.value}%`
    case 'processing': return 'Processing'
    case 'ready': return 'Complete'
    case 'error': return 'Failed'
    default: return ''
  }
})

const statusClass = computed(() => `status-${currentStatus.value}`)

const startPolling = () => {
  pollInterval = setInterval(async () => {
    try {
      const data = await useAuthFetch(`/pdfs/${props.pdfId}/status`)
      if (data.success) {
        currentStatus.value = data.data.status
        if (currentStatus.value === 'ready') {
          displayProgress.value = 100
          clearInterval(pollInterval)
          emit('ready')
        } else if (currentStatus.value === 'error') {
          clearInterval(pollInterval)
        }
      }
    } catch (err) {
      console.error('Polling error:', err)
      clearInterval(pollInterval)
    }
  }, 2000)
}

watch(() => props.initialStatus, (newStatus) => {
  currentStatus.value = newStatus
  if (newStatus === 'processing') {
    displayProgress.value = 100
    startPolling()
  }
})

watch(() => props.initialProgress, (newProgress) => {
  if (currentStatus.value === 'uploading') {
    displayProgress.value = newProgress
  }
})

onMounted(() => {
  if (currentStatus.value === 'processing') {
    displayProgress.value = 100
    startPolling()
  }
})

onUnmounted(() => {
  if (pollInterval) clearInterval(pollInterval)
})
</script>

<style scoped>
.progress-card {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  margin-bottom: 1.5rem;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.75rem;
  font-size: 0.875rem;
}

.filename {
  font-weight: 500;
  color: #1F2937;
}

.status-text {
  font-weight: 600;
}

.status-uploading { color: #2563EB; }
.status-processing { color: #F59E0B; }
.status-ready { color: #10B981; }
.status-error { color: #EF4444; }

.progress-bar-container {
  height: 8px;
  background-color: #F3F4F6;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 0.5rem;
}

.progress-bar {
  height: 100%;
  background-color: #2563EB;
  transition: width 0.3s ease;
}

.is-processing {
  background-color: #F59E0B;
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

.is-error {
  background-color: #EF4444;
}

.processing-detail {
  font-size: 0.75rem;
  color: #6B7280;
  font-style: italic;
}

.ready-state, .error-state {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  margin-top: 0.5rem;
}

.ready-state { color: #10B981; }
.error-state { color: #EF4444; }

.check-icon, .error-icon {
  width: 1.25rem;
  height: 1.25rem;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: .5; }
}
</style>
