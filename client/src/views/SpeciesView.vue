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

            <!-- Header -->
            <v-row class="mb-6">
              <v-col cols="12" md="8">
                <div class="d-flex align-center">
                  <v-icon icon="mdi-leaf" color="primary" size="x-large" class="mr-3" />
                  <div>
                    <h1 class="text-h4 font-weight-bold font-heading primary--text">
                      Управление видами
                    </h1>
                    <div class="text-body-1 text-medium-emphasis font-mono">
                      Таксономия организмов • Виды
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
                        Добавить вид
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
                    <template #item.latin_name="{ item }">
                      <i>{{ item.latin_name }}</i>
                    </template>

                    <template #item.common_name="{ item }">
                      <strong>{{ item.common_name }}</strong>
                    </template>

                    <template #item.genus="{ item }">
                      <v-chip size="small" color="primary" variant="tonal">
                        {{ item.genus_name }}
                      </v-chip>
                    </template>

                    <template #item.family="{ item }">
                      <v-chip size="small" color="secondary" variant="tonal">
                        {{ item.family_name }}
                      </v-chip>
                    </template>

                    <template #item.class="{ item }">
                      <v-chip size="small" variant="tonal">
                        {{ item.class_name }}
                      </v-chip>
                    </template>

                    <template #item.kingdom="{ item }">
                      <v-chip size="small" variant="outlined">
                        {{ item.kingdom_name }}
                      </v-chip>
                    </template>

                    <template #item.actions="{ item }">
                      <v-btn v-if="canUpdate" icon variant="text" size="small" @click="edit(item)">
                        <v-icon>mdi-pencil</v-icon>
                      </v-btn>
                      <v-btn v-if="canDelete" icon variant="text" size="small" color="error" @click="remove(item)">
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

    <SpeciesDialog
        v-model="dialog"
        :species-item="selected"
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
import SpeciesDialog from '@/components/taxonomy/SpeciesDialog.vue'

const auth = useAuthStore()

const canCreate = computed(() => auth.hasPermission('create_taxonomy'))
const canUpdate = computed(() => auth.hasPermission('update_taxonomy'))
const canDelete = computed(() => auth.hasPermission('delete_taxonomy'))

const species = ref([])
const genera = ref([])
const families = ref([])
const classes = ref([])
const kingdoms = ref([])

const loading = ref(false)
const search = ref('')
const dialog = ref(false)
const selected = ref(null)
const showNotifications = ref(false)

const headers = [
  { title: 'Общее название', key: 'common_name' },
  { title: 'Латинское название', key: 'latin_name' },
  { title: 'Род', key: 'genus' },
  { title: 'Семейство', key: 'family' },
  { title: 'Класс', key: 'class' },
  { title: 'Царство', key: 'kingdom' },
  { title: 'Действия', key: 'actions', align: 'end', sortable: false }
]

const filtered = computed(() =>
    species.value.filter(s =>
        s.latin_name.toLowerCase().includes(search.value.toLowerCase()) ||
        (s.common_name || '').toLowerCase().includes(search.value.toLowerCase())
    )
)

const load = async () => {
  loading.value = true

  const [sp, gen, fam, cls, kng] = await Promise.all([
    api.get('/organisms/species'),
    api.get('/organisms/genera'),
    api.get('/organisms/families'),
    api.get('/organisms/classes'),
    api.get('/organisms/kingdoms')
  ])

  genera.value = gen.data
  families.value = fam.data
  classes.value = cls.data
  kingdoms.value = kng.data

  species.value = sp.data.map(s => {
    const g = genera.value.find(x => x.id === s.genus_id)
    const f = families.value.find(x => x.id === g?.family_id)
    const c = classes.value.find(x => x.id === f?.class_id)
    const k = kingdoms.value.find(x => x.id === c?.kingdom_id)

    return {
      ...s,
      genus_name: g?.name || '—',
      family_name: f?.name || '—',
      class_name: c?.name || '—',
      kingdom_name: k?.name || '—'
    }
  })

  loading.value = false
}

const create = () => {
  selected.value = null
  dialog.value = true
}

const edit = (s) => {
  selected.value = s
  dialog.value = true
}

const remove = async (s) => {
  if (!confirm(`Удалить вид "${s.latin_name}"?`)) return
  await api.delete(`/organisms/species/${s.id}`)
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
