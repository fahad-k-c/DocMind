<template>
  <div class="chat-panel" ref="panel">
    <div class="message-list" v-if="messages.length > 0 || streamingMessage">
      <template v-for="(group, date) in groupedMessages" :key="date">
        <div class="date-divider">
          <span>{{ date }}</span>
        </div>
        
        <ChatMessage 
          v-for="msg in group" 
          :key="msg.id" 
          :message="msg" 
          @cite-click="$emit('cite-click', $event)"
        />
      </template>

      <ChatMessage 
        v-if="streamingMessage" 
        :message="{ role: 'assistant', content: streamingMessage }" 
        :is-streaming="true"
      />
      
      <div ref="scrollAnchor" class="scroll-anchor"></div>
    </div>

    <div v-else class="empty-state">
      <div class="empty-icon">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
      </div>
      <h3>Ask your first question</h3>
      <p>I can help you summarize, explain, or find specific details in this document.</p>
    </div>

    <button 
      v-if="showScrollButton" 
      class="btn-scroll-down" 
      @click="scrollToBottom"
    >
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
      </svg>
    </button>
  </div>
</template>

<script setup>
const props = defineProps({
  messages: {
    type: Array,
    default: () => []
  },
  streamingMessage: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['cite-click'])

const panel = ref(null)
const scrollAnchor = ref(null)
const showScrollButton = ref(false)

const groupedMessages = computed(() => {
  const groups = {}
  props.messages.forEach(msg => {
    const date = new Date(msg.createdAt).toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric'
    })
    if (!groups[date]) groups[date] = []
    groups[date].push(msg)
  })
  return groups
})

const scrollToBottom = (behavior = 'smooth') => {
  nextTick(() => {
    scrollAnchor.value?.scrollIntoView({ behavior })
  })
}

const handleScroll = () => {
  if (!panel.value) return
  const { scrollTop, scrollHeight, clientHeight } = panel.value
  const distanceToBottom = scrollHeight - scrollTop - clientHeight
  showScrollButton.value = distanceToBottom > 200
}

watch(() => props.messages.length, () => {
  scrollToBottom()
})

watch(() => props.streamingMessage, (newVal) => {
  if (newVal) {
    // Scroll during streaming if we're already near bottom
    if (!showScrollButton.value) {
      scrollToBottom('auto')
    }
  }
})

onMounted(() => {
  panel.value?.addEventListener('scroll', handleScroll)
  scrollToBottom('auto')
})

onUnmounted(() => {
  panel.value?.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.chat-panel {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem;
  background-color: white;
  position: relative;
  display: flex;
  flex-direction: column;
}

.message-list {
  display: flex;
  flex-direction: column;
  min-height: 100%;
}

.date-divider {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 2rem 0;
  position: relative;
}

.date-divider::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: 1px;
  background-color: #F3F4F6;
  z-index: 1;
}

.date-divider span {
  background-color: white;
  padding: 0 1rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: #9CA3AF;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  z-index: 2;
}

.empty-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 2rem;
  color: #6B7280;
}

.empty-icon svg {
  width: 4rem;
  height: 4rem;
  color: #E5E7EB;
  margin-bottom: 1.5rem;
}

.empty-state h3 {
  font-size: 1.25rem;
  font-weight: 700;
  color: #374151;
  margin-bottom: 0.75rem;
}

.empty-state p {
  font-size: 0.875rem;
  max-width: 300px;
  line-height: 1.6;
}

.btn-scroll-down {
  position: absolute;
  bottom: 1.5rem;
  right: 2rem;
  background-color: white;
  color: #2563EB;
  border: 1px solid #E5E7EB;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 0.2s;
  z-index: 5;
}

.btn-scroll-down:hover {
  background-color: #F9FAFB;
  transform: translateY(-2px);
}

.btn-scroll-down svg {
  width: 1.25rem;
  height: 1.25rem;
}

.scroll-anchor {
  height: 1px;
  width: 100%;
}
</style>
