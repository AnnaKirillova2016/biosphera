<template>
  <v-card flat class="pa-0 text-center">
    <v-avatar size="120" :color="avatarColor" class="mb-3">
      <template v-if="avatarPreview">
        <img :src="avatarPreview" alt="Аватар" />
      </template>
      <template v-else-if="currentAvatar">
        <img :src="currentAvatar" alt="Аватар" />
      </template>
      <template v-else>
        <span class="text-h5 white--text">{{ initials }}</span>
      </template>
    </v-avatar>

    <v-file-input
        v-model="file"
        label="Сменить аватар"
        prepend-icon="mdi-camera"
        accept="image/png, image/jpeg, image/jpg, image/webp"
        dense
        outlined
        class="mt-3"
        @change="previewAvatar"
    ></v-file-input>

    <v-btn
        color="primary"
        class="mt-2"
        :loading="uploading"
        :disabled="!file"
        @click="uploadAvatar"
    >
      Сохранить аватар
    </v-btn>

    <v-alert v-if="message" :type="alertType" class="mt-2" dense>
      {{ message }}
    </v-alert>
  </v-card>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { api } from '@/api/axios'

const props = defineProps({
  currentAvatar: { type: String, default: '' },
  fullName: { type: String, default: '' } // имя пользователя для инициалов
})

const emit = defineEmits(['avatar-updated'])

const file = ref(null)
const avatarPreview = ref('')
const uploading = ref(false)
const message = ref('')
const alertType = ref('success')

const authStore = useAuthStore()

// Инициалы пользователя
const initials = computed(() => {
  if (!props.fullName) return ''
  const names = props.fullName.split(' ')
  return names.map(n => n[0]?.toUpperCase()).join('').slice(0, 2)
})

// Цвет фона аватара (по первой букве имени)
const avatarColor = computed(() => {
  if (props.currentAvatar || avatarPreview.value) return 'grey lighten-1'
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const index = letters.indexOf((props.fullName[0] || 'A').toUpperCase())
  const colors = ['red', 'pink', 'purple', 'deep-purple', 'indigo', 'blue', 'light-blue', 'cyan', 'teal', 'green', 'light-green', 'lime', 'yellow', 'amber', 'orange', 'deep-orange']
  return colors[index % colors.length] || 'grey'
})

function previewAvatar() {
  if (!file.value) return
  avatarPreview.value = URL.createObjectURL(file.value)
}

async function uploadAvatar() {
  if (!file.value) return
  const formData = new FormData()
  formData.append('avatar', file.value)

  try {
    uploading.value = true
    const { data } = await api.post('/users/avatar', formData, {
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    emit('avatar-updated', data.avatarUrl)
    avatarPreview.value = ''
    file.value = null
    message.value = 'Аватар обновлён'
    alertType.value = 'success'
  } catch (err) {
    console.error(err)
    message.value = 'Ошибка загрузки аватара'
    alertType.value = 'error'
  } finally {
    uploading.value = false
  }
}
</script>

<style scoped>
.v-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 2rem;
}
</style>
