<template>
  <div>
    <dashboard-header height="120" @toggle-notifications="notificationsDrawer = !notificationsDrawer" />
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
              <v-col cols="12" lg="12">
                <div class="d-flex align-center mb-6">
                  <v-icon icon="mdi-chart-line" size="x-large" class="mr-3" />
                  <div>
                    <h1 class="text-h4 font-weight-bold">Метрики устройств</h1>
                    <div class="text-body-2">Записи значений параметров устройств</div>
                  </div>
                </div>

                <v-card class="pa-4">
                  <v-row class="mb-4">
                    <v-col cols="12" md="6">
                      <v-text-field
                          v-model="search"
                          placeholder="Поиск по параметрам или устройствам..."
                          prepend-inner-icon="mdi-magnify"
                          variant="outlined"
                          hide-details
                      />
                    </v-col>
                  </v-row>

                  <v-data-table
                      :headers="headers"
                      :items="filteredMetrics"
                      :loading="loading"
                      item-key="id"
                  >
                    <template #item.device_id="{ item }">
                      <v-card class="pa-3" flat>
                        <v-card-title>
                          {{ organismsMap[item.organism_id] || '—' }}
                        </v-card-title>
                        <v-card-subtitle>
                          {{ locationsMap[item.location_id] || '—' }}(<span style="font-style: italic;font-weight: bold;">{{ deviceTypesMap[item.device_type_id] || '—' }}</span>)
                        </v-card-subtitle>
                      </v-card>
                    </template>

                    <template #item.parameter_id="{ item }">
                      {{ parametersMap[item.parameter_id] || item.parameter_id }}
                    </template>

                    <template #item.value="{ item }">
                      <span v-if="item.value_number !== null">{{ item.value_number }}</span>
                      <span v-else-if="item.value_string">{{ item.value_string }}</span>
                      <span v-else-if="item.value_bool !== null">{{ item.value_bool ? 'Вкл' : 'Выкл' }}</span>
                      <span v-else-if="item.value_json">{{ item.value_json }}</span>
                      <span v-else-if="item.value_datetime">{{ formatDateTime(item.value_datetime) }}</span>
                    </template>

                    <template #item.value_type="{ item }">
                      {{ valueTypeLabels[item.value_type] || item.value_type }}
                    </template>

                    <template #item.actions="{ item }">
                      <v-btn icon variant="text" @click="view(item)">
                        <v-icon>mdi-eye</v-icon>
                      </v-btn>
                    </template>
                  </v-data-table>
                </v-card>
              </v-col>
            </v-row>
          </v-col>
        </v-row>
      </v-container>
    </v-main>

    <device-metric-dialog
        v-model="dialog"
        :item="dialogItem"
        :readonly="true"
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

import DeviceMetricDialog from '@/components/devices/DeviceMetricDialog.vue'

const notificationsDrawer = ref(false)
const metrics = ref([])
const devices = ref([])
const parameters = ref([])
const deviceTypes = ref([])
const locations = ref([])
const organisms = ref([])
const loading = ref(false)
const search = ref('')

const dialog = ref(false)
const dialogItem = ref(null)

const valueTypeLabels = {
  number: 'Число',
  string: 'Строка',
  bool: 'Логическое',
  json: 'JSON',
  datetime: 'Дата/Время'
}

// Словари
const parametersMap = computed(() => {
  const map = {}
  parameters.value.forEach(p => map[p.id] = p.parameter_name)
  return map
})

const deviceTypesMap = computed(() => {
  const map = {}
  deviceTypes.value.forEach(d => map[d.id] = d.name)
  return map
})

const locationsMap = computed(() => {
  const map = {}
  locations.value.forEach(l => map[l.id] = l.name)
  return map
})

const organismsMap = computed(() => {
  const map = {}
  organisms.value.forEach(o => {
    map[o.id] = o.description || `Организм ${o.id}`
  })
  return map
})

const headers = [
  { title: 'Устройство', key: 'device_id' },
  { title: 'Параметр', key: 'parameter_id' },
  { title: 'Значение', key: 'value' },
  { title: 'Тип значения', key: 'value_type' },
  { title: 'Время записи', key: 'recorded_at' },
  { title: 'Действия', key: 'actions', align: 'end', sortable: false }
]

const filteredMetrics = computed(() =>
    metrics.value.filter(m =>
        (organismsMap.value[m.organism_id] || '').toLowerCase().includes(search.value.toLowerCase()) ||
        (parametersMap.value[m.parameter_id] || '').toLowerCase().includes(search.value.toLowerCase())
    )
)

const loadMetrics = async () => {
  loading.value = true
  try {
    // Загружаем все справочники
    const [metricsRes, devicesRes, parametersRes, deviceTypesRes, locationsRes, organismsRes] = await Promise.all([
      api.get('/devices/metrics'),
      api.get('/devices'),
      api.get('/devices/parameters'),
      api.get('/devices/types'),
      api.get('/locations'),
      api.get('/organisms')
    ])

    devices.value = devicesRes.data
    parameters.value = parametersRes.data
    deviceTypes.value = deviceTypesRes.data
    locations.value = locationsRes.data
    organisms.value = organismsRes.data

    // Создаем словари для быстрого поиска по id
    const devicesMapById = {}
    devices.value.forEach(d => devicesMapById[d.id] = d)

    // Добавляем к метрикам поля organism_id, device_type_id, location_id
    metrics.value = metricsRes.data.map(m => {
      if (m.value_number !== null) m.value_type = 'number'
      else if (m.value_string) m.value_type = 'string'
      else if (m.value_bool !== null) m.value_type = 'bool'
      else if (m.value_json) m.value_type = 'json'
      else if (m.value_datetime) m.value_type = 'datetime'

      const device = devicesMapById[m.device_id]
      if (device) {
        m.organism_id = device.organism_id
        m.device_type_id = device.device_type_id
        m.location_id = device.location_id
      }

      return m
    })

  } catch (err) {
    console.error('Ошибка при загрузке метрик и справочников:', err)
  } finally {
    loading.value = false
  }
}

const view = async (item) => {
  const res = await api.get(`/devices/metrics/${item.id}`)
  dialogItem.value = res.data
  dialog.value = true
}

const formatDateTime = (value) => {
  if (!value) return '—'

  const date = new Date(value)

  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }).format(date)
}

onMounted(loadMetrics)
</script>