<template>
  <div class="skeleton" :class="variant" :style="customStyle">
    <div class="shimmer"></div>
    <div v-if="variant === 'card'" class="card-content">
      <div class="skeleton-line title"></div>
      <div class="skeleton-line info"></div>
      <div class="skeleton-line actions"></div>
    </div>
    <div v-if="variant === 'message'" class="message-content">
      <div class="skeleton-line text"></div>
      <div class="skeleton-line text short"></div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  variant: {
    type: String,
    default: 'line' // card, message, sidebar, line
  },
  customStyle: {
    type: Object,
    default: () => ({})
  }
})
</script>

<style scoped>
.skeleton {
  position: relative;
  background-color: var(--color-border);
  overflow: hidden;
  border-radius: 4px;
}

.shimmer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.2) 50%,
    transparent 100%
  );
  animation: shimmer 1.5s infinite;
}

@keyframes shimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

.skeleton-line {
  background-color: var(--color-bg);
  border-radius: 4px;
  margin-bottom: 0.5rem;
}

.card-content { padding: 1rem; }
.card-content .title { height: 1.25rem; width: 70%; }
.card-content .info { height: 3rem; width: 100%; margin-top: 1rem; }
.card-content .actions { height: 2.25rem; width: 100%; margin-top: 1rem; }

.message-content { padding: 0.5rem; }
.message-content .text { height: 1rem; width: 100%; }
.message-content .text.short { width: 60%; }

.sidebar { height: 3rem; width: 100%; }
.card { height: 180px; width: 100%; }
</style>
