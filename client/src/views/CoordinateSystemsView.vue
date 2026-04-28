<template>
  <v-app>
    <Header height="120" @toggle-notifications="showNotifications = !showNotifications" />

    <v-main>
      <v-container fluid class="pa-4">
        <v-row>
          <!-- Sidebar -->
          <v-col cols="12" md="3" lg="2">
            <Sidebar />
          </v-col>

          <!-- Content -->
          <v-col cols="12" md="9" lg="10">
            <v-row class="mb-6">
              <v-col cols="12" md="8">
                <div class="d-flex align-center mb-4">
                  <v-icon icon="mdi-axis-arrow" color="primary" size="x-large" class="mr-3" />
                  <div>
                    <h1 class="text-h4 font-weight-bold">
                      Системы координат
                    </h1>
                    <div class="text-body-1 text-medium-emphasis">
                      Справочник систем координат
                    </div>
                  </div>
                </div>

                <v-card class="modules-grid-section pa-4" elevation="1">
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
                          size="large"
                          @click="create"
                      >
                        Добавить систему
                      </v-btn>
                    </v-col>
                  </v-row>

                  <v-data-table
                      :headers="headers"
                      :items="filteredItems"
                      :loading="loading"
                      item-key="id"
                      hover
                  >
                    <template #item.actions="{ item }">
                      <v-btn
                          v-if="canUpdate"
                          icon
                          variant="text"
                          size="small"
                          @click="edit(item)"
                      >
                        <v-icon>mdi-pencil</v-icon>
                      </v-btn>

                      <v-btn
                          v-if="canDelete"
                          icon
                          variant="text"
                          size="small"
                          color="error"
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
    <CoordinateSystemDialog
        v-model="dialog"
        :item="dialogItem"
        @saved="load"
    />

    <PopupNotifications />
    <NotificationsSidebar v-model="showNotifications" />
  </v-app>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { api } from '@/api/Axios'
import { useAuthStore } from '@/stores/auth'

import Header from '@/components/dashboard/Header.vue'
import Sidebar from '@/components/dashboard/Sidebar.vue'
import Footer from '@/components/dashboard/Footer.vue'
import VideoPanel from '@/components/dashboard/VideoPanel.vue'
import PopupNotifications from '@/components/notifications/PopupNotifications.vue'
import NotificationsSidebar from '@/components/notifications/NotificationsSidebar.vue'

import CoordinateSystemDialog from '@/components/locations/CoordinateSystemDialog.vue'

const auth = useAuthStore()
const showNotifications = ref(false)

const canCreate = computed(() => auth.hasPermission('coordinateSystems.create'))
const canUpdate = computed(() => auth.hasPermission('coordinateSystems.update'))
const canDelete = computed(() => auth.hasPermission('coordinateSystems.delete'))

const items = ref([])
const loading = ref(false)
const search = ref('')

const dialog = ref(false)
const dialogItem = ref(null)

const headers = [
  { title: 'Название', key: 'name' },
  { title: 'Действия', key: 'actions', align: 'end', sortable: false }
]

const filteredItems = computed(() =>
    items.value.filter(i =>
        i.name.toLowerCase().includes(search.value.toLowerCase())
    )
)

const load = async () => {
  loading.value = true
  try {
    const res = await api.get('/location/coordinates')
    items.value = res.data
  } catch (err) {
    console.error('Ошибка при загрузке систем координат:', err)
  } finally {
    loading.value = false
  }
}

const create = () => {
  dialogItem.value = null
  dialog.value = true
}

const edit = (item) => {
  dialogItem.value = { ...item }
  dialog.value = true
}

const remove = async (item) => {
  if (!confirm(`Удалить "${item.name}"?`)) return
  await api.delete(`/location/coordinates/${item.id}`)
  await load()
}

onMounted(load)
</script>

<style scoped>
.modules-grid-section {
  background-color: white;
  border-radius: 12px;
  border: 1px solid rgba(var(--v-theme-outline), 0.1);
}
</style>