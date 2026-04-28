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
                <div class="d-flex align-center">
                  <v-icon icon="mdi-database-search" color="primary" size="x-large" class="mr-3" />
                  <div>
                    <h1 class="text-h4 font-weight-bold font-heading primary--text">
                      Организмы
                    </h1>
                    <div class="text-body-1 text-medium-emphasis font-mono">
                      Таксономия и характеристики организмов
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
                          style="margin-top: 5px;"
                          variant="elevated"
                          v-if="canCreate"
                          color="primary"
                          prepend-icon="mdi-plus"
                          size="large"
                          @click="create"
                      >
                        Добавить организм
                      </v-btn>
                    </v-col>
                  </v-row>

                  <v-data-table
                      :headers="headers"
                      :items="filtered"
                      :loading="loading"
                      item-key="id"
                      hover
                  >
                    <template #item.description="{ item }">
                      <strong>{{ item.description }}</strong>
                    </template>

                    <template #item.common_name="{ item }">
                      <strong>{{ item.common_name }}</strong>
                    </template>

                    <template #item.latin_name="{ item }">
                      <em>{{ item.latin_name }}</em>
                    </template>

                    <template #item.family="{ item }">
                      <v-chip size="small" color="primary" variant="tonal">{{ item.family }}</v-chip>
                    </template>

                    <template #item.class="{ item }">
                      <v-chip size="small" color="secondary" variant="tonal">{{ item.class }}</v-chip>
                    </template>

                    <template #item.actions="{ item }">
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
    <OrganismDialog
        v-model="dialog"
        :organism-item="dialogItem"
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
import Sidebar from './../components/dashboard/Sidebar.vue'
import Footer from './../components/dashboard/Footer.vue'
import PopupNotifications from './../components/notifications/PopupNotifications.vue'
import NotificationsSidebar from './../components/notifications/NotificationsSidebar.vue'
import VideoPanel from './../components/dashboard/VideoPanel.vue'
import Header from './../components/dashboard/Header.vue'

import OrganismDialog from '@/components/taxonomy/OrganismDialog.vue'

const auth = useAuthStore()

const canCreate = computed(() => auth.hasPermission('organisms.create'))
const canUpdate = computed(() => auth.hasPermission('organisms.update'))
const canDelete = computed(() => auth.hasPermission('organisms.delete'))

const organisms = ref([])
const loading = ref(false)
const search = ref('')
const dialog = ref(false)
const dialogItem = ref(null)

const headers = [
  { title: 'Название', key: 'description' },
  { title: 'Русское имя', key: 'common_name' },
  { title: 'Латинское имя', key: 'latin_name' },
  { title: 'Семейство', key: 'family' },
  { title: 'Класс', key: 'class' },
  { title: 'Действия', key: 'actions', align: 'end', sortable: false }
]

const filtered = computed(() =>
    organisms.value.filter(o =>
        o.description.toLowerCase().includes(search.value.toLowerCase())
    )
)

const load = async () => {
  loading.value = true
  const res = await api.get('/organisms')
  organisms.value = res.data
  loading.value = false
}

const create = () => {
  dialogItem.value = null
  dialog.value = true
}

const edit = async (o) => {
  try {
    loading.value = true
    const res = await api.get(`/organisms/${o.id}`)
    dialogItem.value = res.data
    dialog.value = true
  } catch (error) {
    console.error('Ошибка при получении данных организма:', error)
  } finally {
    loading.value = false
  }
}

const remove = async (o) => {
  if (!confirm(`Удалить "${o.description}"?`)) return
  await api.delete(`/organisms/${o.id}`)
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
