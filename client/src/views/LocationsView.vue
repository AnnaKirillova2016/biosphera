<template>
  <v-app>
    <Header height="120" @toggle-notifications="showNotifications = !showNotifications" />

    <v-main>
      <v-container fluid class="pa-4">
        <v-row>
          <!-- Sidebar -->
          <v-col cols="12" md="3" lg="2">
            <Sidebar @filter-type="onFilterType" />
          </v-col>

          <!-- Content -->
          <v-col cols="12" md="9" lg="10">
            <v-row class="mb-6">
              <v-col cols="12" md="8">
                <div class="d-flex align-center">
                  <v-icon icon="mdi-map-marker" color="primary" size="x-large" class="mr-3" />
                  <div>
                    <h1 class="text-h4 font-weight-bold font-heading primary--text">
                      Локации
                    </h1>
                    <div class="text-body-1 text-medium-emphasis font-mono">
                      Список локаций и их описание
                    </div>
                  </div>
                </div>

                <v-card class="modules-grid-section pa-4" elevation="1">
                  <v-row class="mb-4">
                    <v-col cols="12" md="4">
                      <v-select
                          v-model="selectedType"
                          :items="types"
                          item-title="name"
                          item-value="name"
                          label="Фильтр по типу"
                          clearable
                          variant="outlined"
                      />
                    </v-col>

                    <v-col cols="12" md="4">
                      <v-text-field
                          v-model="search"
                          placeholder="Поиск по названию..."
                          prepend-inner-icon="mdi-magnify"
                          variant="outlined"
                          hide-details
                      />
                    </v-col>

                    <v-col cols="12" md="4" class="text-right">
                      <v-btn
                          style="margin-top: 5px;"
                          variant="elevated"
                          color="primary"
                          prepend-icon="mdi-plus"
                          size="large"
                          v-if="canCreate"
                          @click="create"
                      >
                        Добавить локацию
                      </v-btn>
                    </v-col>
                  </v-row>

                  <v-data-table
                      :headers="headers"
                      :items="filteredLocations"
                      :loading="loading"
                      item-key="id"
                      hover
                  >
                    <template #item.type_name="{ item }">
                      <v-chip size="small" color="primary" variant="tonal">
                        {{ item.type_name }}
                      </v-chip>
                    </template>

                    <template #item.coordinates="{ item }">
                      {{ item.latitude }}, {{ item.longitude }}
                    </template>

                    <template #item.actions="{ item }">
                      <v-btn
                          icon
                          variant="text"
                          size="small"
                          color="primary"
                          @click="goToDevices(item)"
                      >
                        <v-icon>mdi-chip</v-icon>
                      </v-btn>

                      <v-btn
                          v-if="canUpdate"
                          icon variant="text" size="small"
                          @click="edit(item)"
                      >
                        <v-icon>mdi-pencil</v-icon>
                      </v-btn>

                      <v-btn
                          v-if="canDelete"
                          icon variant="text" size="small" color="error"
                          @click="remove(item)"
                      >
                        <v-icon>mdi-delete</v-icon>
                      </v-btn>
                    </template>
                  </v-data-table>
                </v-card>
              </v-col>

              <v-col cols="12" lg="4">
                <VideoPanel class="mt-6" />
              </v-col>
            </v-row>
          </v-col>
        </v-row>
      </v-container>

      <Footer />
    </v-main>

    <!-- Диалог -->
    <LocationDialog
        v-model="dialog"
        :location-item="dialogItem"
        @saved="loadLocations"
    />

    <PopupNotifications />
    <NotificationsSidebar v-model="showNotifications" />
  </v-app>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { api } from '@/api/Axios'
import { useAuthStore } from '@/stores/auth'
import { useRoute, useRouter } from 'vue-router'
import Sidebar from './../components/dashboard/Sidebar.vue'
import Footer from './../components/dashboard/Footer.vue'
import PopupNotifications from './../components/notifications/PopupNotifications.vue'
import NotificationsSidebar from './../components/notifications/NotificationsSidebar.vue'
import VideoPanel from './../components/dashboard/VideoPanel.vue'
import Header from './../components/dashboard/Header.vue'

import LocationDialog from '@/components/locations/LocationDialog.vue'

const auth = useAuthStore()

const canCreate = computed(() => auth.hasPermission('locations.create'))
const canUpdate = computed(() => auth.hasPermission('locations.update'))
const canDelete = computed(() => auth.hasPermission('locations.delete'))

const locations = ref([])
const types = ref([])
const selectedType = ref(null)
const loading = ref(false)
const search = ref('')
const dialog = ref(false)
const dialogItem = ref(null)

const route = useRoute()
const router = useRouter()
const locationId = route.params.locationId

const headers = [
  { title: 'Название', key: 'name' },
  { title: 'Тип', key: 'type_name' },
  { title: 'Координаты', key: 'coordinates' },
  { title: 'Описание', key: 'description' },
  { title: 'Действия', key: 'actions', align: 'end', sortable: false }
]

const filteredLocations = computed(() => {
  return locations.value.filter(l =>
      (!selectedType.value || l.type_name === selectedType.value) &&
      l.name.toLowerCase().includes(search.value.toLowerCase())
  )
})

const loadLocations = async () => {
  loading.value = true
  try {
    let params = {}

    if (locationId) {
      // Получаем тип локации по locationId
      const res = await api.get(`/locations/${locationId}`)
      const typeId = res.data?.type_id
      if (typeId) params.type_id = typeId
    }

    // Добавляем текстовый поиск, если есть
    if (search.value) params.search = search.value

    // Запросим список с фильтрами
    const resAll = await api.get('/locations', { params })
    locations.value = resAll.data

  } catch (err) {
    console.error('Ошибка при загрузке локаций:', err)
  } finally {
    loading.value = false
  }
}

const loadTypes = async () => {
  try {
    const res = await api.get('/location/types'
  )
    types.value = res.data
  } catch (err) {
    console.error('Ошибка при загрузке типов:', err)
  }
}

const create = () => {
  dialogItem.value = null
  dialog.value = true
}

const edit = async (item) => {
  try {
    loading.value = true
    const res = await api.get(`/locations/${item.id}`)
    dialogItem.value = res.data
    dialog.value = true
  } catch (err) {
    console.error('Ошибка при получении данных локации:', err)
  } finally {
    loading.value = false
  }
}

const remove = async (item) => {
  if (!confirm(`Удалить "${item.name}"?`)) return
  await api.delete(`/locations/${item.id}`)
  await loadLocations()
}

const goToDevices = (location) => {
  router.push({
    name: 'devices',
    params: {
      locationId: location.id
    }
  })
}

// Обработчик события из Sidebar
const onFilterType = (typeName) => {
  selectedType.value = typeName
}

const loadDevices = async () => {
  const res = await api.get('/devices', {
    params: { location_id: locationId }
  })
  devices.value = res.data
}

onMounted(() => {
  loadTypes()
  loadLocations()
})

watch([selectedType, search], loadLocations)
</script>

<style scoped>
.modules-grid-section {
  background-color: white;
  border-radius: 12px;
  border: 1px solid rgba(var(--v-theme-outline), 0.1);
}
</style>
