<template>
  <div class="chat-sidebar">
    <div class="sidebar-header">
      <button class="btn-new-chat" @click="$emit('new-chat')">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        New Chat
      </button>
    </div>

    <div class="session-list" v-if="sessions.length > 0">
      <div 
        v-for="session in sessions" 
        :key="session.id"
        class="session-item"
        :class="{ active: currentSessionId === session.id }"
        @click="$emit('session-select', session.id)"
      >
        <div class="session-info">
          <span class="session-title">{{ session.title }}</span>
          <span class="session-date">{{ formatDate(session.updatedAt) }}</span>
        </div>
        
        <button class="btn-delete" @click.stop="confirmDelete(session)">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>

    <div v-else-if="isLoading" class="sidebar-loading">
      <div v-for="i in 3" :key="i" class="skeleton-item"></div>
    </div>

    <div v-else class="sidebar-empty">
      <p>No chat history for this document.</p>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  sessions: {
    type: Array,
    default: () => []
  },
  currentSessionId: {
    type: String,
    default: null
  },
  isLoading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['session-select', 'new-chat', 'session-delete'])

const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  const now = new Date()
  
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

const confirmDelete = (session) => {
  if (confirm(`Delete chat session "${session.title}"?`)) {
    emit('session-delete', session.id)
  }
}
</script>

<style scoped>
.chat-sidebar {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: #F9FAFB;
  border-right: 1px solid #E5E7EB;
  width: 280px;
}

.sidebar-header {
  padding: 1.25rem;
}

.btn-new-chat {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem;
  background-color: white;
  border: 1px solid #D1D5DB;
  border-radius: 8px;
  color: #374151;
  font-weight: 600;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-new-chat:hover {
  background-color: #F3F4F6;
  border-color: #C1C5CB;
  transform: translateY(-1px);
}

.session-list {
  flex: 1;
  overflow-y: auto;
  padding: 0 0.75rem 1.25rem;
}

.session-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  margin-bottom: 0.25rem;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
  group: hover;
}

.session-item:hover {
  background-color: #F3F4F6;
}

.session-item.active {
  background-color: #EBF2FF;
  border: 1px solid #BFDBFE;
}

.session-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  overflow: hidden;
  flex: 1;
}

.session-title {
  font-size: 0.875rem;
  font-weight: 500;
  color: #1F2937;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.active .session-title {
  color: #1E40AF;
}

.session-date {
  font-size: 0.75rem;
  color: #6B7280;
}

.btn-delete {
  padding: 0.25rem;
  color: #9CA3AF;
  border: none;
  background: transparent;
  opacity: 0;
  transition: opacity 0.2s, color 0.2s;
  cursor: pointer;
}

.session-item:hover .btn-delete {
  opacity: 1;
}

.btn-delete:hover {
  color: #EF4444;
}

.btn-delete svg {
  width: 1rem;
  height: 1rem;
}

.sidebar-loading {
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.skeleton-item {
  height: 3rem;
  background-color: #E5E7EB;
  border-radius: 8px;
  animation: pulse 2s infinite;
}

.sidebar-empty {
  padding: 2rem 1.25rem;
  text-align: center;
  color: #6B7280;
  font-size: 0.875rem;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: .5; }
}

@media (max-width: 768px) {
  .chat-sidebar {
    width: 100%;
    height: auto;
    max-height: 200px;
    border-right: none;
    border-bottom: 1px solid #E5E7EB;
  }
  
  .session-list {
    display: flex;
    padding: 0 1.25rem 1rem;
    gap: 0.75rem;
  }
  
  .session-item {
    min-width: 160px;
    margin-bottom: 0;
  }
}
</style>
