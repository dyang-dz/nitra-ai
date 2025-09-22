<template>
  <!-- Launcher button (visible when minimized) -->
  <transition name="fade">
    <div v-if="!open" class="launcher">
      <q-btn class="launcher-btn" unelevated icon="chat" label="Ask Nitra AI" color="orange-9" text-color="white"
        @click="toggle(true)" aria-label="Open Nitra AI chat" />
    </div>
  </transition>

  <!-- Floating chat window (visible when open) -->
  <transition name="pop">
    <div v-if="open" class="widget">
      <ChatWindow @minimize="toggle(false)" />
    </div>
  </transition>
</template>

<script setup>
import { ref } from 'vue'
import ChatWindow from './ChatWindow.vue'

const open = ref(true)

function toggle(val) {
  open.value = val
}
</script>

<style scoped>
.widget {
  position: fixed;
  right: 28px;
  bottom: 28px;
  z-index: 1000;
}

/* Mobile: reduce bottom-right offset */
@media (max-width: 640px) {
  .widget {
    right: 12px;
    bottom: 12px;
  }
}

/* Launcher container when minimized */
.launcher {
  position: fixed;
  right: 28px;
  bottom: 24px;
  z-index: 1000;
}

/* Launcher button style (rounded orange pill similar to Figma) */
.launcher-btn {
  border-radius: 999px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
  padding: 10px 16px;
}

/* Animations */
.fade-enter-active,
.fade-leave-active {
  transition: opacity .18s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.pop-enter-active {
  transition: transform .18s ease, opacity .18s ease;
}

.pop-enter-from {
  transform: translateY(8px) scale(.98);
  opacity: 0;
}

.pop-leave-active {
  transition: transform .12s ease, opacity .12s ease;
}

.pop-leave-to {
  transform: translateY(8px) scale(.98);
  opacity: 0;
}
</style>
