<template>
  <div class="resizable-container" :style="containerStyle">
    <div 
      class="panel-left" 
      :style="{ width: `${leftWidth}px` }"
    >
      <slot name="left"></slot>
    </div>

    <div 
      class="divider" 
      @mousedown="startResizing"
      @dblclick="resetWidth"
    >
      <div class="divider-line"></div>
    </div>

    <div class="panel-right">
      <slot name="right"></slot>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  storageKey: {
    type: String,
    required: true
  },
  defaultWidth: {
    type: Number,
    default: 380
  },
  minWidth: {
    type: Number,
    default: 300
  },
  maxWidth: {
    type: Number,
    default: 600
  },
  direction: {
    type: String,
    default: 'right' // 'right' means the resizable panel is on the right
  }
})

const leftWidth = ref(props.defaultWidth)
const isResizing = ref(false)

const containerStyle = computed(() => ({
  cursor: isResizing.value ? 'col-resize' : 'default'
}))

const startResizing = (e) => {
  isResizing.value = true
  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', stopResizing)
  document.body.style.userSelect = 'none'
  document.body.style.cursor = 'col-resize'
}

const handleMouseMove = (e) => {
  if (!isResizing.value) return
  
  // Calculate width based on direction
  // For DocMind, we use this between Center and Right panel
  // Center is flexible, Right is fixed width
  const newWidth = window.innerWidth - e.clientX
  
  if (newWidth >= props.minWidth && newWidth <= props.maxWidth) {
    leftWidth.value = newWidth
    localStorage.setItem(props.storageKey, newWidth)
  }
}

const stopResizing = () => {
  isResizing.value = false
  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', stopResizing)
  document.body.style.userSelect = ''
  document.body.style.cursor = ''
}

const resetWidth = () => {
  leftWidth.value = props.defaultWidth
  localStorage.setItem(props.storageKey, props.defaultWidth)
}

onMounted(() => {
  const saved = localStorage.getItem(props.storageKey)
  if (saved) {
    leftWidth.value = parseInt(saved)
  }
})
</script>

<style scoped>
.resizable-container {
  display: flex;
  height: 100%;
  width: 100%;
  overflow: hidden;
}

.panel-left {
  flex: 1;
  min-width: 0;
}

.panel-right {
  min-width: 0;
  height: 100%;
}

.divider {
  width: 8px;
  cursor: col-resize;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: background 0.2s;
  z-index: 10;
  margin: 0 -4px;
}

.divider:hover {
  background: rgba(37, 99, 235, 0.1);
}

.divider-line {
  width: 1px;
  height: 100%;
  background: #E5E7EB;
}

.divider:hover .divider-line {
  background: #2563EB;
  width: 2px;
}
</style>
