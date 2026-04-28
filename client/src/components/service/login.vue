<template>
  <v-container class="fill-height" fluid>
    <v-row justify="center" align="center">
      <v-col cols="12" sm="8" md="6" lg="4">
        <v-card class="pa-6">
          <v-card-title class="text-h5 text-center mb-4">
            Вход в систему
          </v-card-title>

          <v-form @submit.prevent="handleLogin">
            <v-text-field
                v-model="email"
                label="Email"
                type="email"
                required
                :rules="emailRules"
                class="mb-4"
            />

            <v-text-field
                v-model="password"
                label="Пароль"
                type="password"
                required
                :rules="passwordRules"
                class="mb-6"
            />

            <v-alert
                v-if="errorMessage"
                type="error"
                class="mb-4"
            >
              {{ errorMessage }}
            </v-alert>

            <v-btn
                type="submit"
                color="primary"
                block
                size="large"
                :loading="loading"
            >
              Войти
            </v-btn>
          </v-form>

          <v-divider class="my-6" />

          <div class="text-caption text-center text-grey">
            Тестовые данные:<br>
            admin@biosphera.com / qwerty
          </div>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const loading = ref(false)
const errorMessage = ref('')

const emailRules = [
  v => !!v || 'Email обязателен',
  v => /.+@.+\..+/.test(v) || 'Введите корректный email'
]

const passwordRules = [
  v => !!v || 'Пароль обязателен',
  v => v.length >= 3 || 'Пароль должен содержать минимум 3 символа'
]

const handleLogin = async () => {
  loading.value = true
  errorMessage.value = ''

  try {
    await authStore.login({
      email: email.value,
      password: password.value
    })

    // Перенаправляем на дашборд после успешного входа
    router.push('/dashboard')
  } catch (error) {
    errorMessage.value = error.response?.data?.message || 'Ошибка при входе'
  } finally {
    loading.value = false
  }
}
</script>