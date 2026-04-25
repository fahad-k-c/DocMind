<template>
  <Transition name="fade">
    <div v-if="status !== 'ready' && status !== 'idle'" class="processing-overlay">
      <div class="processing-card">
        <h3>{{ title }}</h3>
        <p class="description">{{ description }}</p>

        <div class="steps-container">
          <div v-for="(step, idx) in steps" :key="idx" class="step-item" :class="getStepClass(idx)">
            <div class="step-icon">
              <svg v-if="isStepComplete(idx)" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" /></svg>
              <div v-else-if="isStepActive(idx)" class="spinner-small"></div>
              <span v-else>{{ idx + 1 }}</span>
            </div>
            <span class="step-label">{{ step }}</span>
          </div>
        </div>

        <div class="progress-info">
          <div class="progress-bar-bg">
            <div class="progress-bar-fill" :style="{ width: progress + '%' }"></div>
          </div>
          <p class="eta">Estimated time remaining: {{ estimatedTime }}</p>
        </div>

        <p class="hint">This usually takes 30-60 seconds for a 50-page document.</p>
      </div>
    </div>
  </Transition>
</template>

<script setup>
const props = defineProps({
  status: { type: String, required: true },
  progress: { type: Number, default: 0 }
})

const steps = [
  'Uploading',
  'Extracting Text',
  'Generating Embeddings',
  'Ready to Chat'
]

const title = computed(() => {
  if (props.status === 'uploading') return 'Uploading Document'
  if (props.status === 'processing') return 'Analyzing Content'
  if (props.status === 'error') return 'Processing Failed'
  return 'Processing'
})

const description = computed(() => {
  if (props.status === 'uploading') return 'Sending your file to our secure storage...'
  return 'We are reading your PDF and building an AI index for chatting.'
})

const estimatedTime = computed(() => {
  if (props.status === 'uploading') return 'A few seconds'
  const remaining = 100 - props.progress
  if (remaining > 50) return 'About 45 seconds'
  if (remaining > 20) return 'About 20 seconds'
  return 'Almost done'
})

const activeStepIdx = computed(() => {
  if (props.status === 'uploading') return 0
  if (props.status === 'processing') {
    if (props.progress < 40) return 1
    if (props.progress < 90) return 2
    return 3
  }
  return -1
})

const isStepActive = (idx) => idx === activeStepIdx.value
const isStepComplete = (idx) => idx < activeStepIdx.value

const getStepClass = (idx) => ({
  'active': isStepActive(idx),
  'complete': isStepComplete(idx)
})
</script>

<style scoped>
.processing-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9000;
}

.processing-card {
  background: var(--color-surface);
  padding: 2.5rem;
  border-radius: 16px;
  width: 90%;
  max-width: 500px;
  text-align: center;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
}

h3 { font-size: 1.5rem; font-weight: 800; color: var(--color-text); margin: 0 0 0.5rem; }
.description { color: var(--color-text-muted); font-size: 0.875rem; margin-bottom: 2rem; }

.steps-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 2rem;
  text-align: left;
}

.step-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  color: var(--color-text-muted);
  transition: all 0.3s;
}

.step-item.active { color: var(--color-primary); font-weight: 600; }
.step-item.complete { color: var(--color-success); }

.step-icon {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid currentColor;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  flex-shrink: 0;
}

.step-icon svg { width: 14px; height: 14px; stroke-width: 3; }

.spinner-small {
  width: 12px;
  height: 12px;
  border: 2px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.progress-info { margin-bottom: 1.5rem; }

.progress-bar-bg {
  height: 8px;
  background: var(--color-bg);
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 0.5rem;
}

.progress-bar-fill {
  height: 100%;
  background: var(--color-primary);
  transition: width 0.3s ease;
}

.eta { font-size: 0.75rem; color: var(--color-text-muted); }
.hint { font-size: 0.75rem; color: var(--color-text-muted); font-style: italic; }

@keyframes spin { to { transform: rotate(360deg); } }
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
