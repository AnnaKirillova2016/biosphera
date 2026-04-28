<template>
  <v-menu>
    <template v-slot:activator="{ props }">
      <v-btn variant="tonal" v-bind="props" class="ml-2 rounded-lg" height="60" baseColor="#2e7b32">
        <v-avatar size="36" :color="avatarBgColor" class="mr-2">
          <span class="text-white">{{ userInitials }}</span>
        </v-avatar>
        <div class="text-left">
          <div class="text-body-2 font-weight-medium">{{ userFullName }}</div>
          <div class="text-caption text-medium-emphasis font-mono">{{ userPosition }}</div>
        </div>
      </v-btn>
    </template>

    <v-list density="compact">
      <v-list-item :value="1">
        <v-list-item-title @click="goToProfile">Профиль</v-list-item-title>
      </v-list-item>
      <v-list-item :value="2">
        <v-list-item-title>Настройки</v-list-item-title>
      </v-list-item>
      <v-divider></v-divider>
      <v-list-item :value="3" @click="handleLogout">
        <v-list-item-title class="text-error">Выйти</v-list-item-title>
      </v-list-item>
    </v-list>
  </v-menu>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { api } from '@/api/axios'


const authStore = useAuthStore()
const router = useRouter()

// reactive объект профиля пользователя
const userProfile = ref({
  firstName: '',
  lastName: '',
  position: '',
  email: authStore.user?.email || ''
})

// Загружаем профиль с сервера
const fetchUserProfile = async () => {
  try {
    if (!authStore.user?.id) return
    const { data } = await api.get(`/users/${authStore.user.id}`)
    userProfile.value = data
  } catch (err) {
    console.error('Ошибка при получении профиля:', err)
  }
}

const goToProfile = () => {
  router.push('/profile')
}

onMounted(() => {
  fetchUserProfile()
})

// Полное имя
const userFullName = computed(() => {
  const { firstName, lastName } = userProfile.value
  if (!firstName && !lastName) return userProfile.value.email || 'Пользователь'
  return `${firstName} ${lastName}`
})

// Должность
const userPosition = computed(() => userProfile.value.position || 'Инженер-агрокибернетик')

// Инициалы
const userInitials = computed(() => {
  const { firstName, lastName } = userProfile.value
  if (!firstName && !lastName) return 'ПУ'
  const first = firstName?.[0] || ''
  const last = lastName?.[0] || ''
  return (first + last).toUpperCase()
})

// Цвет аватара на основе имени
const avatarBgColor = computed(() => {
  const { firstName, lastName } = userProfile.value
  const str = (firstName || '') + (lastName || '')
  if (!str) return '#2e7b32'
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }
  return `hsl(${hash % 360}, 60%, 50%)`
})

// Выход
const handleLogout = async () => {
  const confirmLogout = window.confirm('Вы уверены, что хотите выйти?')
  if (!confirmLogout) return
  authStore.logout()
  router.push('/')
  console.log('Выход выполнен успешно')
}
</script>

<style scoped>
.font-mono {
  font-family: var(--font-mono);
}
</style>
