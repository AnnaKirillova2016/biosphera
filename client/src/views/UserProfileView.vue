<template>
  <div>
    <!-- Хедер -->
    <dashboard-header height="120" @toggle-notifications="notificationsDrawer = !notificationsDrawer" />

    <!-- Сайдбар уведомлений -->
    <notifications-sidebar v-model="notificationsDrawer" />

    <v-main class="ma-4">
      <v-container fluid>
        <v-row>
          <!-- Сайдбар навигации -->
          <v-col cols="12" md="3" lg="2">
            <dashboard-sidebar />
          </v-col>

          <!-- Основной контент -->
          <v-col cols="12" md="9" lg="10">

              <user-profile/>
              <v-alert v-if="message" :type="alertType" class="mt-4" dense>
                {{ message }}
              </v-alert>

          </v-col>
        </v-row>
      </v-container>
    </v-main>

    <!-- Футер -->
    <dashboard-footer />

    <!-- Попап уведомлений -->
    <popup-notifications />
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { api } from '@/api/axios'

import DashboardHeader from './../components/dashboard/Header.vue'
import DashboardSidebar from './../components/dashboard/Sidebar.vue'
import DashboardFooter from './../components/dashboard/Footer.vue'
import NotificationsSidebar from './../components/notifications/NotificationsSidebar.vue'
import PopupNotifications from './../components/notifications/PopupNotifications.vue'
import UserProfile from './../components/user/UserProfile.vue'

const authStore = useAuthStore()
const user = authStore.user

// Локальная копия данных для редактирования
const editableUser = reactive({
  fullName: user.fullName || '',
  email: user.email || '',
  position: user.position || '',
  permissions: user.permissions || []
})

const notificationsDrawer = ref(false)
const saving = ref(false)
const message = ref('')
const alertType = ref('success')

// Обновление аватара из дочернего компонента
function onAvatarUpdated(newUrl) {
  authStore.user.avatar = newUrl
}

// Сохранение ФИО и email
async function saveProfile() {
  try {
    saving.value = true
    const payload = {
      fullName: editableUser.fullName,
      email: editableUser.email
    }
    const { data } = await api.put('/users/profile', payload, {
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    authStore.user.fullName = data.fullName
    authStore.user.email = data.email
    message.value = 'Профиль обновлён'
    alertType.value = 'success'
  } catch (err) {
    console.error(err)
    message.value = 'Ошибка обновления профиля'
    alertType.value = 'error'
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.font-heading {
  font-family: var(--font-heading);
}
</style>
