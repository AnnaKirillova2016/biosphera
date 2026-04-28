<template>
  <v-navigation-drawer
      v-model="drawer"
      location="right"
      temporary
      width="380"
  >
    <v-list-item
        v-for="notification in notificationsStore.notifications"
        :key="notification.id"
        :class="[
        'notification-item',
        `notification-item--${notification.importance_name}`,
        { 'opacity-50': notification.is_read }
      ]"
    >
      <template #prepend>
        <v-icon :color="getColor(notification.importance_name)" size="small">
          {{ getIcon(notification.importance_name) }}
        </v-icon>
      </template>

      <v-list-item-title class="text-body-2 font-weight-bold">
        {{ notification.title }}
        <div class="text-caption text-medium-emphasis font-mono">
          {{ formatTime(notification.created_at) }}
        </div>
      </v-list-item-title>

      <v-list-item-subtitle class="text-caption mt-1">
        {{ notification.message }}
      </v-list-item-subtitle>

      <template #append>
        <div class="d-flex flex-column">
          <v-btn
              size="small"
              color="primary"
              variant="tonal"
              class="mb-1"
              @click="markAsRead(notification.id)"
              v-if="!notification.is_read"
          >
            Прочитано
          </v-btn>
          <v-btn size="small" variant="text">Подробнее</v-btn>
        </div>
      </template>
    </v-list-item>
  </v-navigation-drawer>
</template>

<script setup>
import { computed, watch, onMounted, onBeforeUnmount } from 'vue'
import dayjs from 'dayjs'
import { useNotificationsStore } from '@/stores/notificationStore'

const props = defineProps({ modelValue: Boolean })
const emit = defineEmits(['update:modelValue'])

const drawer = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const notificationsStore = useNotificationsStore()

// --- UI HELPERS ---
function getIcon(importance) {
  const icons = {
    critical: 'mdi-alert-circle',
    high: 'mdi-alert',
    medium: 'mdi-information',
    low: 'mdi-check-circle'
  }
  return icons[importance] || 'mdi-information'
}

function getColor(importance) {
  const colors = {
    critical: 'error',
    high: 'warning',
    medium: 'info',
    low: 'success'
  }
  return colors[importance] || 'info'
}

function markAsRead(id) {
  notificationsStore.markAsRead(id)
}

function formatTime(date) {
  return dayjs(date).format('HH:mm')
}

watch(drawer, (val) => {
  if (val) notificationsStore.loadAll()
})

let intervalId = null
onMounted(() => {
  notificationsStore.loadAll()
  intervalId = setInterval(notificationsStore.loadAll, 15000)
})

onBeforeUnmount(() => {
  clearInterval(intervalId)
})


</script>

<style scoped>
.font-mono {
  font-family: var(--font-mono);
}
.notification-item {
  border-left: 3px solid;
  margin: 8px;
  border-radius: 4px;
}
.notification-item--critical {
  border-left-color: rgb(var(--v-theme-error));
  background-color: rgba(var(--v-theme-error), 0.1);
}
.notification-item--high {
  border-left-color: rgb(var(--v-theme-warning));
  background-color: rgba(var(--v-theme-warning), 0.1);
}
.notification-item--medium {
  border-left-color: rgb(var(--v-theme-info));
  background-color: rgba(var(--v-theme-info), 0.1);
}
.notification-item--low {
  border-left-color: rgb(var(--v-theme-success));
  background-color: rgba(var(--v-theme-success), 0.1);
}
.opacity-50 {
  opacity: 0.5;
}
</style>
