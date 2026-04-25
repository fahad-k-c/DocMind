<template>
  <nav class="mobile-bottom-nav" aria-label="Mobile Navigation">
    <button 
      v-for="tab in tabs" 
      :key="tab.id"
      class="nav-item"
      :class="{ active: modelValue === tab.id }"
      @click="handleTabClick(tab.id)"
      :aria-label="tab.label"
    >
      <div class="icon-wrapper">
        <component :is="tab.icon" />
        <span v-if="tab.id === 'chat' && hasNewMessage" class="badge"></span>
      </div>
      <span class="label">{{ tab.label }}</span>
    </button>
  </nav>
</template>

<script setup>
const props = defineProps({
  modelValue: String,
  hasNewMessage: Boolean
})

const emit = defineEmits(['update:modelValue'])

const tabs = [
  { id: 'docs', label: 'Documents', icon: resolveComponent('IconDocs') },
  { id: 'pdf', label: 'PDF View', icon: resolveComponent('IconPdf') },
  { id: 'chat', label: 'Chat', icon: resolveComponent('IconChat') }
]

const handleTabClick = (id) => {
  if (props.modelValue !== id) {
    if ('vibrate' in navigator) {
      navigator.vibrate(10) // Subtle haptic feedback
    }
    emit('update:modelValue', id)
  }
}
</script>

<style scoped>
.mobile-bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 64px;
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
  display: flex;
  justify-content: space-around;
  align-items: center;
  z-index: 1000;
  padding-bottom: env(safe-area-inset-bottom);
}

.nav-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  background: transparent;
  border: none;
  color: var(--color-text-muted);
  font-size: 10px;
  font-weight: 600;
  transition: color 0.2s;
}

.nav-item.active {
  color: var(--color-primary);
}

.icon-wrapper {
  position: relative;
}

.icon-wrapper svg {
  width: 24px;
  height: 24px;
}

.badge {
  position: absolute;
  top: -2px;
  right: -2px;
  width: 8px;
  height: 8px;
  background: var(--color-error);
  border-radius: 50%;
  border: 2px solid var(--color-surface);
}
</style>
