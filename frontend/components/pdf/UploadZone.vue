<template>
  <div 
    class="upload-zone"
    :class="{ 'is-dragging': isDragging, 'has-error': error }"
    @dragover.prevent="onDragOver"
    @dragleave.prevent="onDragLeave"
    @drop.prevent="onDrop"
    @click="triggerFileInput"
  >
    <input 
      type="file" 
      ref="fileInput" 
      class="hidden" 
      accept="application/pdf"
      @change="onFileSelect"
    />
    
    <div class="upload-content">
      <div class="icon-wrapper">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
      </div>
      <h3>Click or drag PDF to upload</h3>
      <p>Maximum file size: 10MB</p>
    </div>

    <div v-if="error" class="error-msg">
      {{ error }}
    </div>

    <div v-if="selectedFile" class="file-preview">
      <span class="file-name">{{ selectedFile.name }}</span>
      <span class="file-size">{{ formatSize(selectedFile.size) }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits(['file-selected'])

const fileInput = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)
const selectedFile = ref<File | null>(null)
const error = ref('')

const onDragOver = () => {
  isDragging.value = true
}

const onDragLeave = () => {
  isDragging.value = false
}

const triggerFileInput = () => {
  fileInput.value?.click()
}

const validateFile = (file: File) => {
  error.value = ''
  if (file.type !== 'application/pdf') {
    error.value = 'Only PDF files are allowed'
    return false
  }
  if (file.size > 10 * 1024 * 1024) {
    error.value = 'File size must be less than 10MB'
    return false
  }
  return true
}

const onFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files[0]) {
    const file = target.files[0]
    if (validateFile(file)) {
      selectedFile.value = file
      emit('file-selected', file)
    }
  }
}

const onDrop = (event: DragEvent) => {
  isDragging.value = false
  if (event.dataTransfer?.files && event.dataTransfer.files[0]) {
    const file = event.dataTransfer.files[0]
    if (validateFile(file)) {
      selectedFile.value = file
      emit('file-selected', file)
    }
  }
}

const formatSize = (bytes: number) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
</script>

<style scoped>
.upload-zone {
  border: 2px dashed #D1D5DB;
  border-radius: 12px;
  padding: 3rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;
  background-color: white;
  position: relative;
}

.upload-zone:hover, .is-dragging {
  border-color: #2563EB;
  background-color: rgba(37, 99, 235, 0.05);
  transform: scale(1.01);
}

.hidden { display: none; }

.upload-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.icon-wrapper svg {
  width: 3rem;
  height: 3rem;
  color: #9CA3AF;
}

.upload-zone:hover .icon-wrapper svg {
  color: #2563EB;
}

h3 {
  font-size: 1.125rem;
  font-weight: 600;
  color: #374151;
}

p {
  font-size: 0.875rem;
  color: #6B7280;
}

.error-msg {
  margin-top: 1rem;
  color: #EF4444;
  font-size: 0.875rem;
}

.file-preview {
  margin-top: 1.5rem;
  padding: 0.75rem;
  background-color: #F3F4F6;
  border-radius: 6px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.875rem;
}

.file-name {
  font-weight: 500;
  color: #1F2937;
  max-width: 250px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-size {
  color: #6B7280;
}

.has-error {
  border-color: #EF4444;
}
</style>
