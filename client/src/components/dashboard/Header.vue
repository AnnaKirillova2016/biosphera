<template>
  <v-app-bar flat color="white" density="compact" scroll-behavior="hide" class="border-b-sm border-primary">
    <!-- Логотип -->
    <v-app-bar-title>
      <div class="d-flex align-center">
        <v-icon icon="mdi-grass" size="large" color="primary" class="mr-3"></v-icon>
        <div>
          <div class="text-h6 font-weight-bold primary--text font-title">БИОСФЕРА-У</div>
          <div class="text-caption text-medium-emphasis font-mono">Центр управления аграрными системами</div>
        </div>
      </div>
    </v-app-bar-title>
    <!-- Панель пользователя -->
      <template v-slot:append>
      <!-- Кнопка уведомлений -->
        <div style="margin-right: 30px">

      <v-btn icon @click="$emit('toggle-notifications')">
        <template v-if="unreadCount > 0">
          <v-badge :content="unreadCount" color="error" dot>
            <v-icon>mdi-bell</v-icon>
          </v-badge>
        </template>
        <template v-else>
          <v-icon>mdi-bell</v-icon>
        </template>
      </v-btn>

      <!-- Меню пользователя -->
      <user-menu />
        </div>
    </template>

  </v-app-bar>
</template>

<script setup>
import UserMenu from '../user/UserMenu.vue'
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { api } from '@/api/axios'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const emit = defineEmits(['toggle-notifications'])

const unreadCount = ref(0)
let intervalId = null

async function loadUnread() {
  if (!auth.isAuthenticated) {
    unreadCount.value = 0
    return
  }

  try {
    const { data } = await api.get('/notifications/my')
    unreadCount.value = data.filter(n => !n.is_read).length
  } catch (e) {
    console.error(e)
  }
}

onMounted(() => {
  loadUnread()
  intervalId = setInterval(loadUnread, 15000)
})

onBeforeUnmount(() => {
  clearInterval(intervalId)
})
</script>


<style scoped>
.font-mono {
  font-family: var(--font-mono), 'Courier New', monospace;
}
.font-title {
  color: var(--color-text-accent);
  font-size: 1.6rem !important;
  font-weight: 700;
  line-height: 1.6;
  letter-spacing: 0.0125em !important;
  font-family: "Roboto", sans-serif;
  text-transform: none !important;
}
.user-panel {
  margin-right: -40px; /* смещение влево */
  display: flex;
  align-items: center;
  gap: 8px; /* расстояние между кнопкой и меню */
}
</style>
