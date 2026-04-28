<template>
  <v-app>
    <Header height="120" @toggle-notifications="showNotifications = !showNotifications" />

    <v-main>
      <v-container fluid class="pa-4">
        <v-row>
          <v-col cols="12" md="3" lg="2">
            <Sidebar />
          </v-col>

          <v-col cols="12" md="9" lg="10">
            <v-row class="mb-6">
              <v-col cols="12" md="8">
                <div class="d-flex align-center">
                  <v-icon icon="mdi-database-search" color="primary" size="x-large" class="mr-3" />
                  <div>
                    <h1 class="text-h4 font-weight-bold font-heading primary--text">
                      {{ title }}
                    </h1>
                    <div class="text-body-1 text-medium-emphasis font-mono">
                      Управление справочником
                    </div>
                  </div>
                </div>

                <v-card class="modules-grid-section pa-4" elevation="1">
                  <v-row class="mb-4">
                    <v-col cols="12" md="6">
                      <v-text-field
                          v-model="search"
                          placeholder="Поиск..."
                          prepend-inner-icon="mdi-magnify"
                          variant="outlined"
                          hide-details
                      />
                    </v-col>

                    <v-col cols="12" md="6" class="text-right">
                      <v-btn
                          style="margin-top: 5px;"
                          variant="elevated"
                          color="primary"
                          prepend-icon="mdi-plus"
                          size="large"
                          @click="create"
                      >
                        Добавить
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
                      <strong>{{ item.name }}</strong>
                    </template>

                    <template #item.actions="{ item }">
                      <v-btn icon variant="text" size="small" @click="edit(item)">
                        <v-icon>mdi-pencil</v-icon>
                      </v-btn>

                      <v-btn icon variant="text" size="small" color="error" @click="remove(item)">
                        <v-icon>mdi-delete</v-icon>
                      </v-btn>
                    </template>
                  </v-data-table>
                </v-card>
              </v-col>
              <v-col cols="12" lg="4">
                <video-panel />
              </v-col>
            </v-row>
          </v-col>
        </v-row>
      </v-container>

      <Footer />
    </v-main>

    <ReferenceDialog
        v-model="dialog"
        :item="dialogItem"
        :endpoint="endpoint"
        @saved="load"
    />

    <PopupNotifications />
    <NotificationsSidebar v-model="showNotifications" />
  </v-app>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useOrganismDictionaries } from '@/stores/organismDictionaries'

import Sidebar from './../components/dashboard/Sidebar.vue'
import Footer from './../components/dashboard/Footer.vue'
import VideoPanel from './../components/dashboard/VideoPanel.vue'
import PopupNotifications from './../components/notifications/PopupNotifications.vue'
import NotificationsSidebar from './../components/notifications/NotificationsSidebar.vue'
import Header from './../components/dashboard/Header.vue'
import ReferenceDialog from './../components/taxonomy/ReferenceDialog.vue'

const props = defineProps({
  endpoint: { type: String, required: true }, // diet_types, habitat_types ...
  title: { type: String, required: true }
})

const store = useOrganismDictionaries()

const search = ref('')
const dialog = ref(false)
const dialogItem = ref(null)
const showNotifications = ref(false)

const headers = [
  { title: 'Название', key: 'name' },
  { title: 'Действия', key: 'actions', align: 'end', sortable: false }
]

/**
 * Маппинг endpoint → нужный массив из pinia
 */
const source = computed(() => {
  switch (props.endpoint) {
    case 'diet_types': return store.dietTypes
    case 'habitat_types': return store.habitatTypes
    case 'climate_zones': return store.climateZones
    case 'activity_patterns': return store.activityPatterns
    case 'reproduction_types': return store.reproductionTypes
    case 'difficulty_levels': return store.difficultyLevels
    default: return []
  }
})

const filtered = computed(() =>
    source.value.filter(i =>
        i.name.toLowerCase().includes(search.value.toLowerCase())
    )
)

const create = () => {
  dialogItem.value = null
  dialog.value = true
}

const edit = (item) => {
  dialogItem.value = item
  dialog.value = true
}

onMounted(() => store.loadAll())
</script>

<style scoped>
.modules-grid-section {
  background-color: white;
  border-radius: 12px;
  border: 1px solid rgba(var(--v-theme-outline), 0.1);
}
</style>
