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

            <!-- Header -->
            <v-row class="mb-6">
              <v-col cols="12" md="8">
                <div class="d-flex align-center">
                  <v-icon icon="mdi-account-tree" color="primary" size="x-large" class="mr-3" />
                  <div>
                    <h1 class="text-h4 font-weight-bold font-heading primary--text">
                      Управление царствами
                    </h1>
                    <div class="text-body-1 text-medium-emphasis font-mono">
                      Таксономия организмов • Царства
                    </div>
                  </div>
                </div>

            <!-- Table -->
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
                    Добавить царство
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
                <template #item.name="{ item }">
                  <div class="d-flex align-center">
                    <v-avatar size="36" color="white" class="mr-3">
                      <v-icon color="primary">mdi-crown</v-icon>
                    </v-avatar>
                    <strong>{{ item.name }}</strong>
                  </div>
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

    <!-- Dialog -->
    <KingdomDialog
        v-model="dialog"
        :kingdom="selected"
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
import Footer from '@/components/dashboard/Footer.vue'
import Sidebar from '@/components/dashboard/Sidebar.vue'
import VideoPanel from '@/components/dashboard/VideoPanel.vue'
import PopupNotifications from '@/components/notifications/PopupNotifications.vue'
import NotificationsSidebar from '@/components/notifications/NotificationsSidebar.vue'
import KingdomDialog from '@/components/taxonomy/KingdomDialog.vue'

const auth = useAuthStore()

// RBAC
const canCreate = computed(() => auth.hasPermission('create_taxonomy'))
const canUpdate = computed(() => auth.hasPermission('update_taxonomy'))
const canDelete = computed(() => auth.hasPermission('delete_taxonomy'))

const kingdoms = ref([])
const loading = ref(false)
const search = ref('')
const dialog = ref(false)
const selected = ref(null)
const showNotifications = ref(false)

const headers = [
  //{ title: 'ID', key: 'id', width: 80 },
  { title: 'Название царства', key: 'name' },
  { title: 'Действия', key: 'actions', align: 'end', sortable: false }
]

const filtered = computed(() =>
    kingdoms.value.filter(k =>
        k.name.toLowerCase().includes(search.value.toLowerCase())
    )
)

const load = async () => {
  loading.value = true
  const { data } = await api.get('/organisms/kingdoms')
  kingdoms.value = data
  loading.value = false
}

const create = () => {
  selected.value = null
  dialog.value = true
}

const edit = (k) => {
  selected.value = k
  dialog.value = true
}

const remove = async (k) => {
  if (!confirm(`Удалить царство "${k.name}"?`)) return
  await api.delete(`/organisms/kingdoms/${k.id}`)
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
