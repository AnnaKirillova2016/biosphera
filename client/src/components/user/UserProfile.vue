<template>
  <v-card class="pa-6" variant="elevated" color="grey-lighten-5">
    <div class="text-h6 font-heading mb-4">Личный кабинет</div>

    <v-row>
      <!-- Аватар -->
      <v-col cols="12" md="4" class="text-center">
        <v-avatar size="190" class="mb-3" :color="avatarBgColor">
          <template v-if="avatarPreview || user.avatar">
            <img :src="avatarPreview || user.avatar" alt="Аватар" />
          </template>
          <template v-else>
            <span class="white--text text-h5">{{ userInitials }}</span>
          </template>
        </v-avatar>
        <v-row style="margin-top: 30px;">
        <v-file-input
            style="margin-right: 5px;"
            v-model="newAvatar"
            label="Сменить аватар"
            prepend-icon="mdi-camera"
            density="compact"
            accept="image/png, image/jpeg, image/jpg, image/webp"
            dense
            clearable
            disabled
            variant="solo"
            class="mb-sm-2"
            @change="previewAvatar"
        ></v-file-input>

        <v-btn
            style="margin-right: -5px; margin-top: 2px;"
            color="primary"
            :loading="uploadingAvatar"
            :disabled="!newAvatar"
            @click="uploadAvatar"
        >
          <v-icon>mdi-upload</v-icon>
        </v-btn>
        </v-row>
      </v-col>

      <!-- Информация профиля -->
      <v-col cols="12" md="8">
        <v-form ref="form" @submit.prevent="saveProfile">
          <v-row dense>
            <v-col cols="12" md="4">
              <v-text-field
                  v-model="editableUser.firstName"
                  label="Имя"
                  outlined
                  dense
                  class="mb-3"
              />
            </v-col>

            <v-col cols="12" md="4">
              <v-text-field
                  v-model="editableUser.Patronymic"
                  label="Отчество"
                  outlined
                  dense
                  class="mb-3"
              />
            </v-col>

            <v-col cols="12" md="4">
              <v-text-field
                  v-model="editableUser.lastName"
                  label="Фамилия"
                  outlined
                  dense
                  class="mb-3"
              />
            </v-col>
          </v-row>

          <v-text-field
              v-model="editableUser.email"
              label="Email"
              outlined
              dense
              class="mb-3"
              readonly
          />

          <v-text-field
              v-model="editableUser.position"
              label="Должность"
              outlined
              dense
              class="mb-3"
              readonly
          />

          <!-- Доступные роли и права -->
          <div class="mb-3">
            <div class="text-subtitle-2 font-weight-medium mb-1">Доступные роли</div>
            <v-chip-group multiple column>
              <v-chip
                  v-for="role in roles"
                  :key="role.id"
                  color="primary"
                  variant="tonal"
                  class="ma-1"
                  disabled
              >
                {{ role.name }}
              </v-chip>
            </v-chip-group>
          </div>

          <div>
            <div class="text-subtitle-2 font-weight-medium mb-1">Доступные права</div>
            <v-chip-group multiple column>
              <v-chip
                  v-for="perm in permissions"
                  :key="perm.code"
                  color="secondary"
                  variant="outlined"
                  class="ma-1"
                  disabled
              >
                {{ perm.description || perm.code }}
              </v-chip>
            </v-chip-group>
          </div>

          <v-btn
              type="submit"
              color="primary"
              class="mt-4"
              :loading="saving"
          >
            Сохранить изменения
          </v-btn>
        </v-form>
      </v-col>
    </v-row>

    <v-alert v-if="message" :type="alertType" class="mt-4" dense>
      {{ message }}
    </v-alert>
  </v-card>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { api } from '@/api/axios'

const authStore = useAuthStore()

const defaultAvatar = '/files/default-avatar.png'

const editableUser = reactive({
  firstName: '',
  Patronymic: '',
  lastName: '',
  email: '',
  position: '',
  avatar: ''
})

const user = reactive({
  avatar: ''
})

const newAvatar = ref(null)
const avatarPreview = ref('')
const uploadingAvatar = ref(false)
const saving = ref(false)
const message = ref('')
const alertType = ref('success')

const roles = ref([])
const permissions = ref([])

// Загружаем профиль с сервера
const loadUserProfile = async () => {
  try {
    const { data } = await api.get(`/users/${authStore.user.id}`)
    editableUser.firstName = data.firstName || ''
    editableUser.Patronymic = data.Patronymic || ''
    editableUser.lastName = data.lastName || ''
    editableUser.email = data.email || ''
    editableUser.position = data.position || ''
    editableUser.avatar = data.avatar || ''
    user.avatar = editableUser.avatar

    // Проверяем, админ ли пользователь
    const rolesRes = await api.get('/roles?active=true')
    const isAdmin = rolesRes.data?.some(r => r.name === 'Администратор')
    if (isAdmin) {
      roles.value = [{ id: 0, name: 'Системный администратор' }]
      permissions.value = [{ code: '*', description: 'Все права' }]
    } else {
      // Загрузка ролей и прав обычного пользователя
      //const rolesRes = await api.get('/roles?active=true')
      roles.value = rolesRes.data

      const permsSet = new Map()
      for (const role of roles.value) {
        const { data: rolePerms } = await api.get(`/roles/${role.id}/permissions`)
        rolePerms.forEach(p => permsSet.set(p.code, p))
      }
      permissions.value = Array.from(permsSet.values())
    }
  } catch (err) {
    console.error('Ошибка при загрузке профиля:', err)
  }
}

onMounted(() => {
  loadUserProfile()
})

// Инициалы для аватара
const userInitials = computed(() => {
  const first = editableUser.firstName?.[0] || ''
  const middle = editableUser.Patronymic?.[0] || ''
  const last = editableUser.lastName?.[0] || ''
  if (!first && !last && !middle) return 'ПУ'
  return (first + last).toUpperCase()
})

// Цвет аватара на основе имени
const avatarBgColor = computed(() => {
  const str = editableUser.firstName + editableUser.Patronymic + editableUser.lastName
  if (!str) return '#2e7b32'
  let hash = 0
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash)
  return `hsl(${hash % 360}, 60%, 50%)`
})

// Предпросмотр аватара
function previewAvatar() {
  if (!newAvatar.value) return
  avatarPreview.value = URL.createObjectURL(newAvatar.value)
}

// Загрузка аватара
async function uploadAvatar() {
  if (!newAvatar.value) return
  const formData = new FormData()
  formData.append('avatar', newAvatar.value)

  try {
    uploadingAvatar.value = true
    const { data } = await api.post('/users/avatar', formData)
    user.avatar = data.avatarUrl
    avatarPreview.value = ''
    newAvatar.value = null
    message.value = 'Аватар обновлён'
    alertType.value = 'success'
  } catch (err) {
    console.error(err)
    message.value = 'Ошибка загрузки аватара'
    alertType.value = 'error'
  } finally {
    uploadingAvatar.value = false
  }
}

// Сохранение ФИО
async function saveProfile() {
  try {
    saving.value = true
    const payload = {
      firstName: editableUser.firstName,
      middleName: editableUser.Patronymic,
      lastName: editableUser.lastName
    }
    const { data } = await api.put('/users/profile', payload)
    editableUser.firstName = data.firstName
    editableUser.Patronymic = data.Patronymic
    editableUser.lastName = data.lastName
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
