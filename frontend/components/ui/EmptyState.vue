<template>
  <div class="empty-state" :class="variant">
    <div class="icon-wrapper">
      <slot name="icon">
        <svg v-if="variant === 'no-pdfs'" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
        <svg v-else-if="variant === 'no-messages'" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
        <svg v-else-if="variant === 'error'" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
        <svg v-else fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" /></svg>
      </slot>
    </div>
    <h3>{{ title }}</h3>
    <p>{{ description }}</p>
    <NuxtLink v-if="actionLabel && actionRoute" :to="actionRoute" class="btn-primary">
      {{ actionLabel }}
    </NuxtLink>
  </div>
</template>

<script setup>
defineProps({
  variant: { type: String, default: 'default' },
  title: { type: String, required: true },
  description: { type: String, required: true },
  actionLabel: String,
  actionRoute: String
})
</script>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  text-align: center;
  background: var(--color-surface);
  border-radius: 12px;
  border: 1px dashed var(--color-border);
}

.icon-wrapper svg {
  width: 4rem;
  height: 4rem;
  color: var(--color-text-muted);
  margin-bottom: 1.5rem;
  opacity: 0.5;
}

h3 { font-size: 1.25rem; font-weight: 700; color: var(--color-text); margin: 0 0 0.75rem; }
p { font-size: 0.875rem; color: var(--color-text-muted); max-width: 320px; line-height: 1.6; margin: 0 0 1.5rem; }

.btn-primary {
  background-color: var(--color-primary);
  color: white;
  padding: 0.625rem 1.25rem;
  border-radius: 6px;
  font-weight: 600;
  text-decoration: none;
  transition: background 0.2s;
}

.btn-primary:hover { background-color: var(--color-primary-hover); }
</style>
