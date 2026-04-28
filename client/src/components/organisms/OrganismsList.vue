<template>
  <v-container fluid class="organisms-list">
    <!-- Хедер с поиском и действиями -->
    <v-card class="mb-6" elevation="2">
      <v-card-title class="d-flex align-center justify-space-between">
        <div>
          <span class="text-h5 font-weight-bold">Каталог организмов</span>
          <span class="text-caption text-medium-emphasis ml-2">
            ({{ filteredOrganisms.length }} из {{ totalItems }})
          </span>
        </div>

        <div class="d-flex align-center gap-2">
          <v-btn
              color="primary"
              prepend-icon="mdi-plus"
              @click="openCreateDialog"
              size="small"
          >
            Добавить
          </v-btn>

          <v-btn
              color="error"
              prepend-icon="mdi-delete"
              :disabled="!selected.length"
              @click="confirmMassDelete"
              size="small"
              variant="outlined"
          >
            Удалить выбранные
          </v-btn>
        </div>
      </v-card-title>

      <v-card-text>
        <!-- Поиск и фильтры -->
        <v-row class="mb-4">
          <v-col cols="12" md="6">
            <v-text-field
                v-model="searchQuery"
                placeholder="Поиск по названию, латинскому названию, семейству..."
                prepend-inner-icon="mdi-magnify"
                density="compact"
                clearable
                hide-details
                @update:modelValue="debouncedSearch"
            />
          </v-col>

          <v-col cols="12" md="6">
            <div class="d-flex gap-2">
              <v-select
                  v-model="filters.kingdom"
                  :items="kingdoms"
                  item-title="kingdom_name"
                  item-value="kingdom_name"
                  placeholder="Царство"
                  density="compact"
                  clearable
                  hide-details
                  class="flex-grow-1"
              />

              <v-select
                  v-model="filters.class"
                  :items="classes"
                  item-title="class_name"
                  item-value="class_name"
                  placeholder="Класс"
                  density="compact"
                  clearable
                  hide-details
                  class="flex-grow-1"
              />

              <v-btn
                  icon
                  size="small"
                  @click="showAdvancedFilters = !showAdvancedFilters"
                  :color="showAdvancedFilters ? 'primary' : ''"
              >
                <v-icon>mdi-filter-variant</v-icon>
              </v-btn>
            </div>
          </v-col>
        </v-row>

        <!-- Расширенные фильтры -->
        <v-expand-transition>
          <div v-if="showAdvancedFilters" class="mb-4">
            <v-row>
              <v-col cols="12" md="3">
                <v-text-field
                    v-model="filters.family"
                    placeholder="Семейство"
                    density="compact"
                    clearable
                    hide-details
                />
              </v-col>

              <v-col cols="12" md="3">
                <v-select
                    v-model="filters.difficulty"
                    :items="difficultyLevels"
                    placeholder="Сложность"
                    density="compact"
                    clearable
                    hide-details
                />
              </v-col>

              <v-col cols="12" md="3">
                <v-text-field
                    v-model="filters.genus"
                    placeholder="Род"
                    density="compact"
                    clearable
                    hide-details
                />
              </v-col>

              <v-col cols="12" md="3">
                <v-text-field
                    v-model="filters.species"
                    placeholder="Вид"
                    density="compact"
                    clearable
                    hide-details
                />
              </v-col>
            </v-row>

            <div class="d-flex justify-end mt-2">
              <v-btn
                  size="small"
                  variant="text"
                  @click="resetFilters"
                  class="mr-2"
              >
                Сбросить фильтры
              </v-btn>

              <v-btn
                  size="small"
                  color="primary"
                  @click="applyFilters"
              >
                Применить
              </v-btn>
            </div>
          </div>
        </v-expand-transition>
      </v-card-text>
    </v-card>

    <!-- Таблица организмов -->
    <v-card elevation="2">
      <v-data-table
          v-model="selected"
          :headers="headers"
          :items="organisms"
          :loading="loading"
          :items-per-page="itemsPerPage"
          :page.sync="page"
          :search="searchQuery"
          :custom-filter="customFilter"
          show-select
          item-value="id"
          @click:row="handleRowClick"
          @update:items-per-page="updateItemsPerPage"
      >
        <!-- Заголовки -->
        <template v-slot:headers>
          <tr>
            <th>
              <v-checkbox
                  :model-value="selected.length === organisms.length"
                  :indeterminate="selected.length > 0 && selected.length < organisms.length"
                  @click="toggleSelectAll"
                  hide-details
                  density="comfortable"
              />
            </th>
            <th v-for="header in headers" :key="header.key" class="text-left">
              {{ header.title }}
            </th>
            <th class="text-right">Действия</th>
          </tr>
        </template>

        <!-- Строки данных -->
        <template v-slot:item="{ item, isSelected, select }">
          <tr
              :class="{ 'selected-row': isSelected }"
              @dblclick="openEditDialog(item)"
          >
            <td @click.stop>
              <v-checkbox
                  :model-value="isSelected"
                  @click="select(!isSelected)"
                  hide-details
                  density="comfortable"
              />
            </td>

            <td>
              <div class="d-flex align-center">
                <v-avatar v-if="item.image_url" size="40" class="mr-3">
                  <v-img :src="item.image_url" :alt="item.common_name" />
                </v-avatar>
                <div>
                  <div class="font-weight-medium">{{ item.common_name }}</div>
                  <div class="text-caption text-medium-emphasis">
                    {{ item.latin_name }}
                  </div>
                </div>
              </div>
            </td>

            <td>
              <v-chip size="small" :color="getKingdomColor(item.kingdom_name)">
                {{ item.kingdom_name }}
              </v-chip>
            </td>

            <td>{{ item.class_name || '—' }}</td>

            <td>{{ item.family || '—' }}</td>

            <td>
              <v-chip
                  size="small"
                  :color="getDifficultyColor(item.difficulty_level)"
                  variant="flat"
              >
                {{ getDifficultyLabel(item.difficulty_level) }}
              </v-chip>
            </td>

            <td>
              <div v-if="item.temperature_optimal_celsius">
                {{ item.temperature_optimal_celsius }}°C
              </div>
              <div v-else>—</div>
            </td>

            <td>
              <div v-if="item.humidity_optimal_percent">
                {{ item.humidity_optimal_percent }}%
              </div>
              <div v-else>—</div>
            </td>

            <td>
              <v-icon
                  :color="item.is_active ? 'success' : 'error'"
                  size="small"
              >
                {{ item.is_active ? 'mdi-check-circle' : 'mdi-cancel' }}
              </v-icon>
            </td>

            <td class="text-right">
              <v-btn
                  icon
                  size="small"
                  @click.stop="openEditDialog(item)"
                  class="mr-1"
              >
                <v-icon size="small">mdi-pencil</v-icon>
              </v-btn>

              <v-btn
                  icon
                  size="small"
                  color="error"
                  @click.stop="confirmDelete(item)"
              >
                <v-icon size="small">mdi-delete</v-icon>
              </v-btn>
            </td>
          </tr>
        </template>

        <!-- Состояние загрузки -->
        <template v-slot:loading>
          <tr>
            <td colspan="10" class="text-center py-8">
              <v-progress-circular indeterminate color="primary" />
              <div class="mt-2">Загрузка данных...</div>
            </td>
          </tr>
        </template>

        <!-- Нет данных -->
        <template v-slot:no-data>
          <div class="text-center py-8">
            <v-icon size="64" color="grey-lighten-2">mdi-leaf-off</v-icon>
            <div class="text-h6 mt-4">Организмы не найдены</div>
            <div class="text-body-2 text-medium-emphasis mt-2">
              {{ searchQuery || Object.values(filters).some(f => f)
                ? 'Попробуйте изменить параметры поиска'
                : 'Добавьте первый организм'
              }}
            </div>
            <v-btn
                v-if="!searchQuery && !Object.values(filters).some(f => f)"
                color="primary"
                class="mt-4"
                @click="openCreateDialog"
            >
              <v-icon left>mdi-plus</v-icon>
              Добавить организм
            </v-btn>
          </div>
        </template>
      </v-data-table>

      <!-- Пагинация -->
      <v-card-actions class="d-flex justify-space-between align-center">
        <div class="text-caption text-medium-emphasis">
          Выбрано: {{ selected.length }}
        </div>

        <div class="d-flex align-center">
          <span class="text-caption mr-2">Строк на странице:</span>
          <v-select
              v-model="itemsPerPage"
              :items="[10, 20, 50, 100]"
              density="compact"
              hide-details
              style="width: 100px"
              @update:modelValue="updateItemsPerPage"
          />

          <v-pagination
              v-model="page"
              :length="Math.ceil(filteredOrganisms.length / itemsPerPage)"
              :total-visible="5"
              density="comfortable"
              class="ml-4"
          />
        </div>
      </v-card-actions>
    </v-card>

    <!-- Диалог создания/редактирования -->
    <v-dialog v-model="editDialog" max-width="800">
      <v-card>
        <v-card-title class="d-flex justify-space-between align-center">
          <span>{{ editingItem.id ? 'Редактирование' : 'Создание' }} организма</span>
          <v-btn icon @click="editDialog = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-card-text>
          <organism-form
              v-if="editDialog"
              :organism="editingItem"
              :kingdoms="kingdoms"
              :classes="classes"
              @save="handleSave"
              @cancel="editDialog = false"
          />
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Диалог подтверждения удаления -->
    <v-dialog v-model="deleteDialog" max-width="500">
      <v-card>
        <v-card-title class="text-h6">
          Подтверждение удаления
        </v-card-title>

        <v-card-text>
          <div v-if="massDelete">
            Вы уверены, что хотите удалить {{ selected.length }} выбранных организмов?
            <div class="text-caption text-medium-emphasis mt-2">
              Это действие нельзя отменить.
            </div>
          </div>
          <div v-else>
            Удалить организм <strong>{{ deletingItem.common_name }}</strong>?
            <div class="text-caption text-medium-emphasis mt-2">
              {{ deletingItem.latin_name }}
            </div>
          </div>
        </v-card-text>

        <v-card-actions class="justify-end">
          <v-btn @click="deleteDialog = false" variant="text">
            Отмена
          </v-btn>
          <v-btn
              color="error"
              @click="massDelete ? performMassDelete() : performDelete()"
          >
            Удалить
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useToast } from 'vue-toast-notification'
import OrganismForm from './OrganismForm.vue'

const toast = useToast()

// Данные
const organisms = ref([])
const filteredOrganisms = ref([])
const selected = ref([])
const loading = ref(false)
const totalItems = ref(0)

// Пагинация
const page = ref(1)
const itemsPerPage = ref(20)

// Поиск и фильтры
const searchQuery = ref('')
const showAdvancedFilters = ref(false)
const filters = ref({
  kingdom: null,
  class: null,
  family: null,
  difficulty: null,
  genus: null,
  species: null
})

// Справочники
const kingdoms = ref([])
const classes = ref([])
const difficultyLevels = [
  { title: 'Новичок', value: 'новичок' },
  { title: 'Легкий', value: 'легкий' },
  { title: 'Средний', value: 'средний' },
  { title: 'Сложный', value: 'сложный' },
  { title: 'Эксперт', value: 'эксперт' }
]

// Диалоги
const editDialog = ref(false)
const deleteDialog = ref(false)
const editingItem = ref({})
const deletingItem = ref({})
const massDelete = ref(false)

// Заголовки таблицы
const headers = ref([

  { title: 'Название', key: 'common_name', sortable: true },
  //{ title: 'Царство', key: 'kingdom_name', sortable: true },
  //{ title: 'Класс', key: 'class_name', sortable: true },
  { title: 'Семейство', key: 'family', sortable: true },
  { title: 'Сложность', key: 'difficulty_level', sortable: true },
  //{ title: 'Температура', key: 'temperature', sortable: false },
  //{ title: 'Влажность', key: 'humidity', sortable: false }
  { title: 'Используется', key: 'is_active', sortable: true }
  //{ title: 'Действия', key: 'actions', sortable: false }
])

// Вычисляемые свойства
const paginatedOrganisms = computed(() => {
  const start = (page.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value
  return filteredOrganisms.value.slice(start, end)
})

// Методы
async function fetchOrganisms() {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: page.value,
      limit: itemsPerPage.value,
      ...Object.fromEntries(
          Object.entries(filters.value)
              .filter(([_, value]) => value)
      )
    })

    const response = await fetch(`/api/organisms?${params}`)
    const data = await response.json()

    organisms.value = data.organisms
    filteredOrganisms.value = data.organisms
    totalItems.value = data.pagination.total
  } catch (error) {
    toast.error('Ошибка загрузки данных')
    console.error('Error fetching organisms:', error)
  } finally {
    loading.value = false
  }
}

async function fetchReferenceData() {
  try {
    const [kingdomsRes, classesRes] = await Promise.all([
      fetch('/api/organisms/kingdoms'),
      fetch('/api/organisms/classes')
    ])

    kingdoms.value = await kingdomsRes.json()
    classes.value = await classesRes.json()
  } catch (error) {
    console.error('Error fetching reference data:', error)
  }
}

function customFilter(value, search, item) {
  if (!search) return true

  const searchLower = search.toLowerCase()
  return (
      (item.common_name && item.common_name.toLowerCase().includes(searchLower)) ||
      (item.latin_name && item.latin_name.toLowerCase().includes(searchLower)) ||
      (item.family && item.family.toLowerCase().includes(searchLower)) ||
      (item.genus && item.genus.toLowerCase().includes(searchLower)) ||
      (item.species && item.species.toLowerCase().includes(searchLower))
  )
}

function applyFilters() {
  filteredOrganisms.value = organisms.value.filter(organism => {
    return Object.entries(filters.value).every(([key, value]) => {
      if (!value) return true

      const organismValue = organism[key]
      if (!organismValue) return false

      if (typeof organismValue === 'string') {
        return organismValue.toLowerCase().includes(value.toLowerCase())
      }
      return organismValue === value
    })
  })

  page.value = 1
}

function resetFilters() {
  filters.value = {
    kingdom: null,
    class: null,
    family: null,
    difficulty: null,
    genus: null,
    species: null
  }
  filteredOrganisms.value = organisms.value
  page.value = 1
}

function debouncedSearch() {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    applyFilters()
  }, 300)
}

let searchTimeout

function handleRowClick(event, { item }) {
  const checkbox = event.target.closest('td:first-child input[type="checkbox"]')
  if (!checkbox) {
    const index = selected.value.findIndex(id => id === item.id)
    if (index > -1) {
      selected.value.splice(index, 1)
    } else {
      selected.value.push(item.id)
    }
  }
}

function openEditDialog(item) {
  editingItem.value = { ...item }
  editDialog.value = true
}

function openCreateDialog() {
  editingItem.value = {
    kingdom_id: null,
    class_id: null,
    common_name: '',
    latin_name: '',
    family: '',
    genus: '',
    species: '',
    description: '',
    difficulty_level: 'средний',
    is_active: true
  }
  editDialog.value = true
}

function confirmDelete(item) {
  deletingItem.value = item
  massDelete.value = false
  deleteDialog.value = true
}

function confirmMassDelete() {
  massDelete.value = true
  deleteDialog.value = true
}

async function performDelete() {
  try {
    const response = await fetch(`/api/organisms/${deletingItem.value.id}`, {
      method: 'DELETE'
    })

    if (response.ok) {
      toast.success(`Организм "${deletingItem.value.common_name}" удален`)
      await fetchOrganisms()
    } else {
      const error = await response.json()
      toast.error(error.error || 'Ошибка удаления')
    }
  } catch (error) {
    toast.error('Ошибка при удалении')
  } finally {
    deleteDialog.value = false
    deletingItem.value = {}
  }
}

async function performMassDelete() {
  try {
    const deletePromises = selected.value.map(id =>
        fetch(`/api/organisms/${id}`, { method: 'DELETE' })
    )

    await Promise.all(deletePromises)
    toast.success(`Удалено ${selected.value.length} организмов`)
    selected.value = []
    await fetchOrganisms()
  } catch (error) {
    toast.error('Ошибка при массовом удалении')
  } finally {
    deleteDialog.value = false
    massDelete.value = false
  }
}

async function handleSave(organismData) {
  try {
    const url = organismData.id
        ? `/api/organisms/${organismData.id}`
        : '/api/organisms'

    const method = organismData.id ? 'PUT' : 'POST'

    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(organismData)
    })

    if (response.ok) {
      toast.success(
          organismData.id
              ? 'Организм обновлен'
              : 'Организм создан'
      )
      editDialog.value = false
      await fetchOrganisms()
    } else {
      const error = await response.json()
      toast.error(error.error || 'Ошибка сохранения')
    }
  } catch (error) {
    toast.error('Ошибка при сохранении')
  }
}

function toggleSelectAll() {
  if (selected.value.length === paginatedOrganisms.value.length) {
    selected.value = []
  } else {
    selected.value = paginatedOrganisms.value.map(item => item.id)
  }
}

function updateItemsPerPage(value) {
  itemsPerPage.value = value
  page.value = 1
  localStorage.setItem('organismsItemsPerPage', value)
}

function getKingdomColor(kingdom) {
  const colors = {
    'Растения': 'green',
    'Животные': 'blue',
    'Грибы': 'orange',
    'Бактерии': 'red',
    'Археи': 'purple'
  }
  return colors[kingdom] || 'grey'
}

function getDifficultyColor(level) {
  const colors = {
    'новичок': 'success',
    'легкий': 'green',
    'средний': 'warning',
    'сложный': 'orange',
    'эксперт': 'error'
  }
  return colors[level] || 'grey'
}

function getDifficultyLabel(level) {
  const labels = {
    'новичок': 'Новичок',
    'легкий': 'Легкий',
    'средний': 'Средний',
    'сложный': 'Сложный',
    'эксперт': 'Эксперт'
  }
  return labels[level] || level
}

// Хуки жизненного цикла
onMounted(async () => {
  const savedItemsPerPage = localStorage.getItem('organismsItemsPerPage')
  if (savedItemsPerPage) {
    itemsPerPage.value = parseInt(savedItemsPerPage)
  }

  await Promise.all([fetchOrganisms(), fetchReferenceData()])
})

// Наблюдатели
watch(page, () => {
  fetchOrganisms()
})

watch(itemsPerPage, () => {
  fetchOrganisms()
})
</script>

<style scoped>
.organisms-list {
  max-width: 1920px;
  margin: 0 auto;
}

.gap-2 {
  gap: 8px;
}

.selected-row {
  background-color: rgba(var(--v-theme-primary), 0.05);
}

.selected-row:hover {
  background-color: rgba(var(--v-theme-primary), 0.08) !important;
}

tr {
  cursor: pointer;
}

tr:hover {
  background-color: rgba(0, 0, 0, 0.02);
}

.v-data-table td {
  vertical-align: middle;
}
</style>