<template>
  <div class="chat-input-container">
    <div v-if="isStreaming" class="streaming-indicator">
      <div class="dots">
        <span></span><span></span><span></span>
      </div>
      <span>DocMind is thinking...</span>
    </div>
    
    <div class="input-wrapper">
      <textarea
        ref="textarea"
        v-model="question"
        rows="1"
        :placeholder="isStreaming ? 'Waiting for response...' : 'Ask anything about this document...'"
        :disabled="isStreaming"
        maxlength="2000"
        @input="adjustHeight"
        @keydown.enter.exact.prevent="handleSend"
      ></textarea>
      
      <button 
        class="btn-send" 
        :disabled="isStreaming || !question.trim()"
        @click="handleSend"
      >
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
        </svg>
      </button>
    </div>
    
    <div class="input-footer">
      <span class="char-count" :class="{ 'at-limit': question.length >= 1900 }">
        {{ question.length }}/2000
      </span>
      <span class="hint">Shift + Enter for new line</span>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  isStreaming: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['send'])

const question = ref('')
const textarea = ref(null)

const adjustHeight = () => {
  if (!textarea.value) return
  textarea.value.style.height = 'auto'
  const newHeight = Math.min(textarea.value.scrollHeight, 150)
  textarea.value.style.height = `${newHeight}px`
}

const handleSend = () => {
  if (props.isStreaming || !question.value.trim()) return
  
  emit('send', question.value.trim())
  question.value = ''
  nextTick(() => {
    adjustHeight()
  })
}

watch(() => props.isStreaming, (newVal) => {
  if (!newVal) {
    nextTick(() => {
      textarea.value?.focus()
    })
  }
})
</script>

<style scoped>
.chat-input-container {
  padding: 1.25rem;
  background-color: white;
  border-top: 1px solid #E5E7EB;
  position: relative;
}

.streaming-indicator {
  position: absolute;
  top: -2.5rem;
  left: 1.25rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.875rem;
  color: #6B7280;
  background: white;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  border: 1px solid #E5E7EB;
}

.dots {
  display: flex;
  gap: 3px;
}

.dots span {
  width: 4px;
  height: 4px;
  background-color: #2563EB;
  border-radius: 50%;
  animation: bounce 1.4s infinite ease-in-out both;
}

.dots span:nth-child(1) { animation-delay: -0.32s; }
.dots span:nth-child(2) { animation-delay: -0.16s; }

@keyframes bounce {
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1.0); }
}

.input-wrapper {
  display: flex;
  align-items: flex-end;
  gap: 0.75rem;
  background-color: #F3F4F6;
  border-radius: 12px;
  padding: 0.5rem 0.75rem;
  border: 1px solid transparent;
  transition: all 0.2s;
}

.input-wrapper:focus-within {
  background-color: white;
  border-color: #2563EB;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}

textarea {
  flex: 1;
  background: transparent;
  border: none;
  resize: none;
  padding: 0.5rem 0.25rem;
  font-size: 1rem;
  line-height: 1.5;
  color: #1F2937;
  max-height: 150px;
  outline: none;
}

textarea:disabled {
  cursor: not-allowed;
  opacity: 0.7;
}

.btn-send {
  background-color: #2563EB;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 2px;
}

.btn-send:hover:not(:disabled) {
  background-color: #1D4ED8;
  transform: translateY(-1px);
}

.btn-send:disabled {
  background-color: #D1D5DB;
  cursor: not-allowed;
}

.btn-send svg {
  width: 1.25rem;
  height: 1.25rem;
}

.input-footer {
  display: flex;
  justify-content: space-between;
  margin-top: 0.5rem;
  padding: 0 0.25rem;
}

.char-count, .hint {
  font-size: 0.75rem;
  color: #9CA3AF;
}

.at-limit {
  color: #EF4444;
}
</style>
