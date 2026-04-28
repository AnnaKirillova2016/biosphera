<template>
  <div>
    <dashboard-header height="120"  @toggle-notifications="notificationsDrawer = !notificationsDrawer" />

    <notifications-sidebar v-model="notificationsDrawer" />
    <v-main class="ma-4">
      <v-container fluid >
        <v-row>
          <!-- Сайдбар -->
          <v-col cols="12" md="3" lg="2">
            <dashboard-sidebar />
          </v-col>
          <v-col cols="12" md="9" lg="10">

            <v-row class="mt-6">
              <v-col cols="12" lg="8">
                <div class="d-flex align-center mb-6">
                  <v-icon icon="mdi-chip" size="x-large" class="mr-3" />
                  <div>
                    <h1 class="text-h4 font-weight-bold">Устройства</h1>
                    <div class="text-body-2">Список всех устройств системы</div>
                  </div>
                </div>
            <v-card class="pa-4">
              <v-row >
                <v-col cols="4">
                  <v-text-field
                      v-model="search"
                      placeholder="Поиск по коду..."
                      prepend-inner-icon="mdi-magnify"
                      variant="outlined"
                  />
                </v-col>
              </v-row>

              <v-data-table
                  :headers="headers"
                  :items="devices"
                  :loading="loading"
                  item-key="id"
              >
                <template #item.status_name="{ item }">
                  <v-chip size="small" color="primary" variant="tonal">
                    {{ item.status_name }}
                  </v-chip>
                </template>

                <template #item.actions="{ item }">
                  <v-btn icon variant="text" @click="edit(item)">
                    <v-icon>mdi-pencil</v-icon>
                  </v-btn>

                  <v-btn
                      icon
                      variant="text"
                      color="warning"
                      @click="decommission(item)"
                  >
                    <v-icon>mdi-power</v-icon>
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

    <DeviceDialog
        v-model="dialog"
        :device-item="dialogItem"
        @saved="loadDevices"
    />
  </div>
  <popup-notifications />
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue'
import { api } from '@/api/Axios'
import DashboardHeader from '@/components/dashboard/Header.vue'
import DeviceDialog from '@/components/devices/DeviceDialog.vue'
import PopupNotifications from "../components/notifications/PopupNotifications.vue"
import VideoPanel from "../components/dashboard/VideoPanel.vue"
import DashboardSidebar from "@/components/dashboard/sidebar.vue"
import { useRoute } from 'vue-router'

const route = useRoute()
const devices = ref([])
const loading = ref(false)
const dialog = ref(false)
const dialogItem = ref(null)
const search = ref('')
const locationId = computed(() => route.params.locationId)

const headers = [
  { title: 'Код', key: 'device_code' },
  { title: 'Тип', key: 'device_type_name' },
  { title: 'Локация', key: 'location_name' },
  { title: 'Статус', key: 'status_name' },
  { title: 'Действия', key: 'actions', sortable: false, align: 'end' }
]

const loadDevices = async () => {
  loading.value = true
  try {
    const res = await api.get('/devices', {
      params: {
        location_id: locationId.value, // 🔥 ВАЖНО
        device_code: search.value || undefined
      }
    })
    devices.value = res.data
  } finally {
    loading.value = false
  }
}

const edit = async (item) => {
  const res = await api.get(`/devices/${item.id}`)
  dialogItem.value = res.data
  dialog.value = true
}

const decommission = async (item) => {
  if (!confirm('Снять устройство с эксплуатации?')) return

  // статус "Снят с эксплуатации" ищем по имени
  const statuses = await api.get('/devices/statuses')
  const decommissioned = statuses.data.find(s => s.name === 'Снят с эксплуатации')

  await api.put(`/devices/${item.id}`, {
    ...item,
    status_id: decommissioned.id
  })

  loadDevices()
}

watch(
    () => route.params.locationId,
    () => {
      loadDevices()
    },
    { immediate: true }
)
</script>
