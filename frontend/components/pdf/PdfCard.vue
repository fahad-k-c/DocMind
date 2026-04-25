<template>
  <div v-if="loading" class="pdf-card skeleton">
    <div class="skeleton-title"></div>
    <div class="skeleton-info"></div>
    <div class="skeleton-actions"></div>
  </div>

  <div v-else class="pdf-card">
    <div class="card-header">
      <h3 :title="pdf.filename">{{ pdf.filename }}</h3>
      <span class="status-badge" :class="`status-${pdf.status}`">
        {{ pdf.status }}
      </span>
    </div>

    <div class="card-body">
      <div class="info-item">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
        <span>{{ pdf.pageCount || '?' }} pages</span>
      </div>
      <div class="info-item">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"/></svg>
        <span>{{ formatSize(pdf.fileSize) }}</span>
      </div>
      <div class="info-item date">
        <span>Uploaded {{ formatDate(pdf.createdAt) }}</span>
      </div>
    </div>

    <div class="card-actions">
      <button 
        class="btn-chat" 
        :disabled="pdf.status !== 'ready'"
        @click="navigateTo(`/chat/${pdf.id}`)"
      >
        Chat
      </button>
      <button class="btn-delete" @click="handleDelete" title="Delete PDF">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  pdf?: any
  loading?: boolean
}>()

const emit = defineEmits(['delete'])

const formatSize = (bytes: number) => {
  if (!bytes) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

const handleDelete = () => {
  if (confirm(`Are you sure you want to delete "${props.pdf.filename}"?`)) {
    emit('delete', props.pdf.id)
  }
}
</script>

<style scoped>
.pdf-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 1px 2px rgba(0,0,0,0.05);
  transition: all 0.2s ease;
  border: 1px solid #E5E7EB;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.pdf-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  border-color: #D1D5DB;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

h3 {
  font-size: 1rem;
  font-weight: 600;
  color: #111827;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.status-badge {
  font-size: 0.75rem;
  padding: 0.25rem 0.5rem;
  border-radius: 9999px;
  text-transform: capitalize;
  font-weight: 500;
}

.status-ready { background: #D1FAE5; color: #065F46; }
.status-processing { background: #FEF3C7; color: #92400E; }
.status-error { background: #FEE2E2; color: #991B1B; }

.card-body {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: #6B7280;
}

.info-item svg {
  width: 1rem;
  height: 1rem;
}

.date {
  font-size: 0.75rem;
  margin-top: 0.25rem;
}

.card-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: auto;
}

.btn-chat {
  flex: 1;
  background: #2563EB;
  color: white;
  padding: 0.5rem;
  border-radius: 6px;
  font-weight: 600;
  font-size: 0.875rem;
  border: none;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-chat:hover:not(:disabled) {
  background: #1D4ED8;
}

.btn-chat:disabled {
  background: #93C5FD;
  cursor: not-allowed;
}

.btn-delete {
  padding: 0.5rem;
  color: #9CA3AF;
  border: 1px solid #E5E7EB;
  border-radius: 6px;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-delete:hover {
  color: #EF4444;
  border-color: #FCA5A5;
  background: #FEF2F2;
}

.btn-delete svg {
  width: 1.25rem;
  height: 1.25rem;
}

/* Skeleton Styles */
.skeleton div {
  background: #F3F4F6;
  border-radius: 4px;
  animation: pulse 2s infinite;
}

.skeleton-title { height: 1.25rem; width: 70%; }
.skeleton-info { height: 3rem; width: 100%; }
.skeleton-actions { height: 2.25rem; width: 100%; }

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: .5; }
}
</style>
