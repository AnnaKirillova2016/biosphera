<template>
  <v-card variant="elevated" class="pa-4" color="grey-lighten-5">
    <div class="text-overline text-primary mb-4 font-heading">ЗАГРУЗКА ИЗОБРАЖЕНИЙ</div>

    <v-form @submit.prevent="handleUpload">
      <v-file-input
          v-model="file"
          label="Выберите изображение"
          prepend-icon="mdi-file-image"
          outlined
          dense
          accept=".png,.jpg,.jpeg,.gif,.webp"
          :rules="[fileRule]"
          class="mb-4"
      ></v-file-input>

      <v-text-field
          v-model="description"
          label="Описание изображения"
          prepend-icon="mdi-text"
          outlined
          dense
          class="mb-4"
      ></v-text-field>

      <v-btn
          type="submit"
          color="primary"
          :loading="uploading"
          :disabled="uploading || !file"
          class="me-2"
      >
        Загрузить
      </v-btn>

      <v-btn
          type="button"
          variant="tonal"
          color="secondary"
          @click="resetForm"
      >
        Сбросить
      </v-btn>
    </v-form>

    <v-alert
        v-if="message"
        :type="alertType"
        dense
        class="mt-4"
        border="start"
    >
      {{ message }}
    </v-alert>
  </v-card>
</template>

<script setup>
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { api } from '@/api/axios'

const file = ref(null)
const description = ref('')
const uploading = ref(false)
const message = ref('')
const alertType = ref('success')

const authStore = useAuthStore()

const fileRule = (value) => {
  if (!value) return 'Файл обязателен'
  const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp']
  if (!allowed.includes(value.type)) return 'Разрешены только изображения'
  return true
}

function resetForm() {
  file.value = null
  description.value = ''
  message.value = ''
}

async function handleUpload() {
  if (!file.value) return

  const formData = new FormData()
  formData.append('image', file.value)
  formData.append('description', description.value)

  try {
    uploading.value = true
    const { data } = await api.post('/images/upload', formData, {
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    message.value = `Файл загружен: ${data.filePath}`
    alertType.value = 'success'
    resetForm()
  } catch (err) {
    console.error(err)
    message.value = 'Ошибка загрузки файла'
    alertType.value = 'error'
  } finally {
    uploading.value = false
  }
}
</script>

<style scoped>
.font-heading {
  font-family: var(--font-heading);
}
</style>
