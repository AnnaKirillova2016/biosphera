<template>
  <div class="popup-container">
    <transition-group name="popup">
      <v-alert
          v-for="(popup, index) in popups"
          :key="popup.id"
          :type="popup.type"
          variant="tonal"
          class="mb-2"
          closable
          @click:close="closePopup(index)"
      >
        <template #prepend>
          <v-icon :icon="getIcon(popup.type)" size="small" />
        </template>
        <div class="text-body-2 font-weight-bold">{{ popup.title }}</div>
        <div class="text-caption">{{ popup.message }}</div>
      </v-alert>
    </transition-group>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useNotificationsStore } from '@/stores/notificationStore'

const auth = useAuthStore()
const popups = ref([])
let intervalId = null
const notificationsStore = useNotificationsStore()

// -------------------- ICONS --------------------
function getIcon(importance) {
  const icons = {
    critical: 'mdi-alert-circle',
    high: 'mdi-alert',
    medium: 'mdi-information',
    low: 'mdi-check-circle'
  }
  return icons[importance] || 'mdi-information'
}

// -------------------- CLOSE --------------------
function closePopup(index) {
  const popup = popups.value[index]
  markAsRead(popup.id)
  popups.value.splice(index, 1)
}

// -------------------- MARK AS READ --------------------
async function markAsRead(id) {
  try {
    // вызываем метод store
    await notificationsStore.markAsRead(id)

    const index = popups.value.findIndex(p => p.id === id)
    if (index !== -1) popups.value.splice(index, 1)
  } catch (e) {
    console.error('Ошибка отметки уведомления как прочитанного', e)
  }
}

// -------------------- AUTO CLOSE --------------------
function startAutoClose(popup) {
  if (popup.duration > 0) {
    setTimeout(() => {
      const index = popups.value.findIndex(p => p.id === popup.id)
      if (index !== -1) closePopup(index)
    }, popup.duration)
  }
}

// -------------------- LOAD NOTIFICATIONS --------------------
async function loadNotifications() {
  try {
    if (!auth.isAuthenticated) return

    const data = await notificationsStore.loadUnreadNotifications()
    data.forEach(n => {
      if (!n.is_read && !popups.value.find(p => p.id === n.id)) {
        popups.value.push(n)
        startAutoClose(n)
      }
    })

    // Ограничение на 3 popup
    while (popups.value.length > 3) popups.value.shift()
  } catch (e) {
    console.error('Ошибка загрузки уведомлений', e)
  }
}

// -------------------- LIFECYCLE --------------------
onMounted(async () => {
  await loadNotifications()
  intervalId = setInterval(loadNotifications, 15000) // опрос каждые 15 сек
})

onBeforeUnmount(() => {
  if (intervalId) clearInterval(intervalId)
})
</script>

<style scoped>
.popup-container {
  position: fixed;
  bottom: 20px;
  right: 20px;
  width: 320px;
  z-index: 1000;
}

.popup-enter-active,
.popup-leave-active {
  transition: all 0.3s ease;
}

.popup-enter-from,
.popup-leave-to {
  opacity: 0;
  transform: translateY(30px);
}
</style>
