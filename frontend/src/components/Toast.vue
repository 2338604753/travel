<script setup>
import { useToast } from "../composables/useToast";
const { toasts } = useToast();
</script>

<template>
  <Teleport to="body">
    <div class="toast-wrap">
      <transition-group name="toast">
        <div v-for="t in toasts" :key="t.id" class="toast" :class="t.type">
          <span v-if="t.type === 'success'">✅</span>
          <span v-else-if="t.type === 'error'">⚠️</span>
          <span v-else>ℹ️</span>
          {{ t.message }}
        </div>
      </transition-group>
    </div>
  </Teleport>
</template>

<style scoped>
.toast-wrap {
  position: fixed;
  top: 74px;
  right: 20px;
  z-index: 999;
  display: flex;
  flex-direction: column;
  gap: 10px;
  pointer-events: none;
}
.toast {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 11px 16px;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 8px 24px rgba(20, 40, 80, 0.16);
  border: 1px solid var(--line);
  font-size: 14px;
  color: var(--ink);
  min-width: 220px;
  max-width: 340px;
}
.toast.success {
  border-left: 3px solid var(--ok);
}
.toast.error {
  border-left: 3px solid #d84a4a;
}
.toast.info {
  border-left: 3px solid var(--brand);
}
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
</style>
