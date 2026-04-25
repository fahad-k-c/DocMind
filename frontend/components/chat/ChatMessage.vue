<template>
  <div class="message-wrapper" :class="[message.role]">
    <div class="message-card" :class="{ 'is-streaming': isStreaming }">
      <div class="message-content" v-html="renderedContent"></div>
      
      <div v-if="message.citations && message.citations.length > 0" class="message-citations">
        <span class="citation-label">Sources:</span>
        <div class="citation-list">
          <button 
            v-for="(cite, idx) in message.citations" 
            :key="idx"
            class="citation-chip"
            @click="$emit('cite-click', cite)"
          >
            Page {{ cite.page_number }}
          </button>
        </div>
      </div>

      <div v-if="isStreaming" class="typing-cursor"></div>
    </div>
  </div>
</template>

<script setup>
import { marked } from 'marked'

const props = defineProps({
  message: {
    type: Object,
    required: true
  },
  isStreaming: {
    type: Boolean,
    default: false
  }
})

defineEmits(['cite-click'])

const renderedContent = computed(() => {
  if (!props.message.content) return ''
  return marked.parse(props.message.content, {
    breaks: true,
    gfm: true
  })
})
</script>

<style scoped>
.message-wrapper {
  display: flex;
  width: 100%;
  margin-bottom: 1.5rem;
}

.message-wrapper.user {
  justify-content: flex-end;
}

.message-wrapper.assistant {
  justify-content: flex-start;
}

.message-card {
  max-width: 80%;
  padding: 1rem 1.25rem;
  border-radius: 12px;
  position: relative;
  line-height: 1.6;
}

.user .message-card {
  background-color: #2563EB;
  color: white;
  border-bottom-right-radius: 2px;
}

.assistant .message-card {
  background-color: white;
  color: #1F2937;
  border-bottom-left-radius: 2px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #E5E7EB;
}

.message-content :deep(p) {
  margin: 0 0 0.75rem 0;
}

.message-content :deep(p:last-child) {
  margin-bottom: 0;
}

.message-content :deep(code) {
  background-color: rgba(0, 0, 0, 0.05);
  padding: 0.2rem 0.4rem;
  border-radius: 4px;
  font-family: monospace;
}

.user .message-content :deep(code) {
  background-color: rgba(255, 255, 255, 0.2);
}

.message-citations {
  margin-top: 1rem;
  padding-top: 0.75rem;
  border-top: 1px solid #F3F4F6;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.citation-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: #6B7280;
  text-transform: uppercase;
  letter-spacing: 0.025em;
}

.citation-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.citation-chip {
  background-color: #F3F4F6;
  color: #374151;
  font-size: 0.75rem;
  font-weight: 500;
  padding: 0.25rem 0.625rem;
  border-radius: 9999px;
  border: 1px solid #E5E7EB;
  cursor: pointer;
  transition: all 0.2s;
}

.citation-chip:hover {
  background-color: #E5E7EB;
  border-color: #D1D5DB;
  transform: translateY(-1px);
}

.typing-cursor {
  display: inline-block;
  width: 2px;
  height: 1.2em;
  background-color: #2563EB;
  margin-left: 4px;
  vertical-align: middle;
  animation: blink 1s step-end infinite;
}

@keyframes blink {
  from, to { opacity: 1; }
  50% { opacity: 0; }
}

@media (max-width: 640px) {
  .message-card {
    max-width: 90%;
  }
}
</style>
