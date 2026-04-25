<template>
  <div class="highlight-layer">
    <div 
      v-for="hl in pageHighlights" 
      :key="hl.id"
      class="highlight-rect"
      :class="{ active: activeHighlightId === hl.id }"
      :style="getHighlightStyle(hl)"
      @click="$emit('highlight-click', hl)"
      @contextmenu.prevent="onRightClick($event, hl)"
    >
      <div v-if="hl.note" class="highlight-tooltip">
        {{ hl.note }}
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  highlights: {
    type: Array,
    default: () => []
  },
  pageNumber: {
    type: Number,
    required: true
  },
  activeHighlightId: {
    type: String,
    default: null
  }
})

const emit = defineEmits(['highlight-click', 'highlight-delete'])

const pageHighlights = computed(() => {
  return props.highlights.filter(h => h.pageNumber === props.pageNumber)
})

const getHighlightStyle = (hl) => {
  const { x, y, width, height } = hl.position
  return {
    left: `${x}%`,
    top: `${y}%`,
    width: `${width}%`,
    height: `${height}%`,
    backgroundColor: hl.color || '#F59E0B66'
  }
}

const onRightClick = (event, hl) => {
  if (confirm('Delete this highlight?')) {
    emit('highlight-delete', hl.id)
  }
}
</script>

<style scoped>
.highlight-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 10;
}

.highlight-rect {
  position: absolute;
  cursor: pointer;
  pointer-events: auto;
  mix-blend-mode: multiply;
  transition: transform 0.2s, box-shadow 0.2s;
}

.highlight-rect:hover {
  transform: scale(1.02);
  box-shadow: 0 0 0 2px rgba(0,0,0,0.1);
}

.highlight-rect.active {
  animation: pulse 1.5s infinite;
  box-shadow: 0 0 0 3px #2563EB;
  z-index: 11;
}

.highlight-tooltip {
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  background: #1F2937;
  color: white;
  padding: 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  white-space: nowrap;
  opacity: 0;
  transition: opacity 0.2s;
  pointer-events: none;
  margin-bottom: 0.5rem;
}

.highlight-rect:hover .highlight-tooltip {
  opacity: 1;
}

@keyframes pulse {
  0% { opacity: 0.6; }
  50% { opacity: 1; }
  100% { opacity: 0.6; }
}
</style>
