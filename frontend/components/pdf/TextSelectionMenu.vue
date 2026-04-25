<template>
  <div 
    v-if="show" 
    class="text-selection-menu" 
    :style="menuStyle"
    @mousedown.stop
  >
    <button class="menu-item" @click="$emit('highlight')">
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
      Highlight
    </button>
    <div class="divider"></div>
    <button class="menu-item" @click="$emit('ask')">
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
      Ask
    </button>
    <div class="divider"></div>
    <button class="menu-item" @click="handleCopy">
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
      Copy
    </button>
  </div>
</template>

<script setup>
const props = defineProps({
  show: Boolean,
  position: {
    type: Object,
    default: () => ({ x: 0, y: 0 })
  },
  selectedText: String
})

const emit = defineEmits(['highlight', 'ask', 'copy'])

const menuStyle = computed(() => ({
  left: `${props.position.x}px`,
  top: `${props.position.y}px`
}))

const handleCopy = () => {
  navigator.clipboard.writeText(props.selectedText)
  emit('copy')
}
</script>

<style scoped>
.text-selection-menu {
  position: fixed;
  background: #1F2937;
  color: white;
  padding: 0.25rem;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 0.25rem;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  z-index: 1000;
  transform: translate(-50%, -120%);
}

.menu-item {
  background: transparent;
  border: none;
  color: white;
  padding: 0.5rem 0.75rem;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: background 0.2s;
  white-space: nowrap;
}

.menu-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.menu-item svg {
  width: 1rem;
  height: 1rem;
  color: #9CA3AF;
}

.divider {
  width: 1px;
  height: 1.5rem;
  background: rgba(255, 255, 255, 0.1);
}
</style>
