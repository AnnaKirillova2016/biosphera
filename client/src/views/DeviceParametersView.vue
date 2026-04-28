<template>
  <div>
    <dashboard-header
        height="120"
        @toggle-notifications="notificationsDrawer = !notificationsDrawer"
    />

    <notifications-sidebar v-model="notificationsDrawer" />

    <v-main class="ma-4">
      <v-container fluid>
        <v-row>
          <!-- Sidebar -->
          <v-col cols="12" md="3" lg="2">
            <dashboard-sidebar />
          </v-col>

          <!-- Content -->
          <v-col cols="12" md="9" lg="10">
            <v-row class="mt-6">
              <v-col cols="12" lg="8">
                <div class="d-flex align-center mb-6">
                  <v-icon icon="mdi-tune" size="x-large" class="mr-3" />
                  <div>
                    <h1 class="text-h4 font-weight-bold">
                      Параметры устройств
                    </h1>
                    <div class="text-body-2">
                      Справочник параметров умных устройств
                    </div>
                  </div>
                </div>

                <v-card class="pa-4">
                  <v-row class="mb-4">
                    <v-col cols="12" md="6">
                      <v-text-field
                          v-model="search"
                          placeholder="Поиск по названию..."
                          prepend-inner-icon="mdi-magnify"
                          variant="outlined"
                          hide-details
                      />
                    </v-col>

                    <v-col cols="12" md="6" class="text-right">
                      <v-btn
                          v-if="canCreate"
                          color="primary"
                          prepend-icon="mdi-plus"
                          @click="create"
                      >
                        Добавить параметр
                      </v-btn>
                    </v-col>
                  </v-row>

                  <v-data-table
                      :headers="headers"
                      :items="filteredParameters"
                      :loading="loading"
                      item-key="id"
                  >
                    <template #item.value_type="{ item }">
                      {{ valueTypeLabels[item.value_type] || item.value_type }}
                    </template>


                    <template #item.actions="{ item }">
                      <v-btn
                          v-if="canUpdate"
                          icon
                          variant="text"
                          @click="edit(item)"
                      >
                        <v-icon>mdi-pencil</v-icon>
                      </v-btn>

                      <v-btn
                          v-if="canDelete"
                          icon
                          variant="text"
                          color="error"
                          @click="remove(item)"
                      >
                        <v-icon>mdi-delete</v-icon>
                      </v-btn>
                    </template>
                  </v-data-table>
                </v-card>
              </v-col>

              <!-- Правая колонка -->
              <v-col cols="12" lg="4">
                <video-panel />
              </v-col>
            </v-row>
          </v-col>
        </v-row>
      </v-container>
    </v-main>

    <device-parameter-dialog
        v-model="dialog"
        :item="dialogItem"
        @saved="loadParameters"
    />

    <popup-notifications />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { api } from '@/api/Axios'
import { useAuthStore } from '@/stores/auth'

import DashboardHeader from '@/components/dashboard/Header.vue'
import DashboardSidebar from '@/components/dashboard/sidebar.vue'
import NotificationsSidebar from '@/components/notifications/NotificationsSidebar.vue'
import PopupNotifications from '@/components/notifications/PopupNotifications.vue'
import VideoPanel from '@/components/dashboard/VideoPanel.vue'

import DeviceParameterDialog from '@/components/devices/DeviceParameterDialog.vue'

const auth = useAuthStore()
const notificationsDrawer = ref(false)

const canCreate = computed(() => auth.hasPermission('deviceParameters.create'))
const canUpdate = computed(() => auth.hasPermission('deviceParameters.update'))
const canDelete = computed(() => auth.hasPermission('deviceParameters.delete'))

const parameters = ref([])
const loading = ref(false)
const search = ref('')

const dialog = ref(false)
const dialogItem = ref(null)

const valueTypeLabels = {
  number: 'Число',
  string: 'Строка',
  bool: 'Логическое',
  json: 'JSON'
}

const headers = [
  { title: 'Название', key: 'parameter_name' },
  { title: 'Ед. измерения', key: 'unit' },
  { title: 'Тип значения', key: 'value_type' },
  { title: 'Описание', key: 'description' },
  { title: 'Действия', key: 'actions', align: 'end', sortable: false }
]

const filteredParameters = computed(() =>
    parameters.value.filter(p =>
        p.parameter_name.toLowerCase().includes(search.value.toLowerCase())
    )
)

const loadParameters = async () => {
  loading.value = true
  try {
    const res = await api.get('/devices/parameters')
    parameters.value = res.data
  } catch (err) {
    console.error('Ошибка при загрузке параметров устройств:', err)
  } finally {
    loading.value = false
  }
}

const create = () => {
  dialogItem.value = null
  dialog.value = true
}

const edit = async (item) => {
  const res = await api.get(`/devices/parameters/${item.id}`)
  dialogItem.value = res.data
  dialog.value = true
}

const remove = async (item) => {
  if (!confirm(`Удалить параметр "${item.parameter_name}"?`)) return
  await api.delete(`/devices/parameters/${item.id}`)
  loadParameters()
}

onMounted(loadParameters)
</script>