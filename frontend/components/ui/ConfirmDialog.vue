<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="isOpen" class="modal-overlay" @click.self="cancel">
        <div class="modal-content" @keydown.esc="cancel" @keydown.enter="confirm" tabindex="0">
          <h3>{{ title }}</h3>
          <p>{{ message }}</p>
          <div class="modal-actions">
            <button class="btn-cancel" @click="cancel">{{ cancelLabel }}</button>
            <button 
              class="btn-confirm" 
              :class="{ danger }" 
              @click="confirm"
            >
              {{ confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
const { isOpen, title, message, confirmLabel, cancelLabel, danger, confirm, cancel } = useConfirm()
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9998;
}

.modal-content {
  background: var(--color-surface);
  padding: 2rem;
  border-radius: 12px;
  max-width: 400px;
  width: 90%;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  outline: none;
}

h3 { margin-top: 0; color: var(--color-text); }
p { color: var(--color-text-muted); line-height: 1.5; }

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
}

button {
  padding: 0.625rem 1.25rem;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  border: none;
}

.btn-cancel {
  background: var(--color-bg);
  color: var(--color-text);
}

.btn-confirm {
  background: var(--color-primary);
  color: white;
}

.btn-confirm.danger {
  background: var(--color-error);
}

.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
