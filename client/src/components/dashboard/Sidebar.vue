<template>
  <v-card variant="elevated" class="pa-3" color="grey-lighten-5">
    <div class="text-overline text-primary mb-3 font-heading">СЕКТОРЫ УПРАВЛЕНИЯ</div>

    <v-list density="compact" nav class="bg-transparent">
      <!-- обычные пункты -->
      <v-list-item
          v-for="item in menuItems1"
          :key="item.title"
          :prepend-icon="item.icon"
          :title="item.title"
          :to="item.page"
          :active="isActive(item.page)"
          rounded="lg"
      />
    </v-list>

    <div class="text-overline text-primary mb-3 font-heading mt-6">БАЗА ЗНАНИЙ</div>

    <v-list density="compact" nav class="bg-transparent">
      <v-list-item
          v-for="item in menuItems2"
          :key="item.title"
          :prepend-icon="item.icon"
          :title="item.title"
          :to="item.page"
          :active="isActive(item.page)"
          rounded="lg"
      />

      <!-- Настройки — отдельная группа -->
      <v-list-group v-model="settingsOpen" rounded="lg">
        <template v-slot:activator="{ props }">
          <v-list-item
              v-bind="props"
              prepend-icon="mdi-cog"
              title="Справочники"
          />
        </template>

        <v-list-item
            v-for="child in settingsChildren"
            :key="child.title"
            :prepend-icon="child.icon"
            :title="child.title"
            :to="child.page"
            :active="isActive(child.page)"
        />
      </v-list-group>

      <v-list-group v-model="locationsOpen" rounded="lg">
        <template v-slot:activator="{ props }">
          <v-list-item
              v-bind="props"
              prepend-icon="mdi-map"
              title="Локации"
          />
        </template>

        <v-list-item
            v-for="child in locationsChildren"
            :key="child.title"
            :prepend-icon="child.icon"
            :title="child.title"
            :to="child.page"
            :active="isActive(child.page)"
        />
      </v-list-group>

      <v-list-group v-model="devicesOpen" rounded="lg">
        <template v-slot:activator="{ props }">
          <v-list-item
              v-bind="props"
              prepend-icon="mdi-monitor-dashboard"
              title="Устройства"
          />
        </template>

        <v-list-item
            v-for="child in devicesChildren"
            :key="child.title"
            :prepend-icon="child.icon"
            :title="child.title"
            :to="child.page"
            :active="isActive(child.page)"
        />
      </v-list-group>
    </v-list>
  </v-card>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const menuItems1 = ref([
  { icon: 'mdi-view-dashboard', title: 'Главная', page:'/' },
  { icon: 'mdi-sprout', title: 'Оранжереи', page:'/locations/6'},
  { icon: 'mdi-greenhouse', title: 'Тепличные комплексы', page:'/greenhouses'},
  { icon: 'mdi-water-pump', title: 'Гидропоника', page:'/hydroponics'},
  { icon: 'mdi-tractor', title: 'Поля', page:'/arables'},
  { icon: 'mdi-egg', title: 'Курятники', page:'/coops'},
  { icon: 'mdi-pig', title: 'Свинарники', page:'/pig_farms'},
  { icon: 'mdi-cow', title: 'Пастбища', page:'/pastures'},
  { icon: 'mdi-chart-bar', title: 'Аналитика', page:'/analitics'},
  { icon: 'mdi-camera', title: 'Видеонаблюдение', page:'/video_monitoring'}
])

const menuItems2 = ref([
  { icon: 'mdi-database-search', title: 'Каталог организмов', page:'/organisms' }
])

const settingsChildren = ref([
  { icon: 'mdi-crown', title: 'Царства', page:'/kingdoms' },
  { icon: 'mdi-shape-outline', title: 'Классы', page:'/classes' },
  { icon: 'mdi-family-tree', title: 'Семейство', page:'/families' },
  { icon: 'mdi-dna', title: 'Род', page:'/genera' },
  { icon: 'mdi-leaf', title: 'Вид', page:'/species' },
  { icon: 'mdi-leaf-circle', title: 'Подвид', page:'/subspecies' },
  { icon: 'mdi-food-apple', title: 'Типы питания', page:'/diet-types' },
  { icon: 'mdi-earth', title: 'Среда обитания', page:'/habitat-types' },
  { icon: 'mdi-weather-sunny', title: 'Климат. зоны', page:'/climate-zones' },
  { icon: 'mdi-clock-outline', title: 'Активность', page:'/activity-patterns' },
  { icon: 'mdi-baby', title: 'Размножение', page:'/reproduction-types' },
  { icon: 'mdi-star-circle', title: 'Сложность ухода', page:'/difficulty-levels' },
])

const locationsChildren = ref([
  { icon: 'mdi-map-marker', title: 'Локации', page:'/locations' },
  { icon: 'mdi-map-legend', title: 'Типы локаций', page:'/locationtypes' },
  { icon: 'mdi-map-marker-question', title: 'Типы координат', page:'/coordinate_types' },
])

const devicesChildren = ref([
  { icon: 'mdi-devices', title: 'Устройства', page:'/devices' },
  { icon: 'mdi-format-list-bulleted-type', title: 'Типы устройств', page:'/devices_types' },
  { icon: 'mdi-list-status', title: 'Статусы', page:'/devices_statuses' },
  { icon: 'mdi-protocol', title: 'Протоколы', page:'/devices_networkProtocols' },
  { icon: 'mdi-cogs', title: 'Возможные параметры', page:'/devices_parameters' },
  { icon: 'mdi-view-list', title: 'Метрики', page:'/devices_metrics' },
])

// Группы раскрываются, если текущий путь внутри них
const settingsOpen = ref(false)
const locationsOpen = ref(false)
const devicesOpen = ref(false)

const isActive = (page) => {
  return route.path === page
}

// Автоматическое раскрытие групп при смене route
watch(() => route.path, (newPath) => {
  settingsOpen.value = settingsChildren.value.some(i => newPath.startsWith(i.page))
  locationsOpen.value = locationsChildren.value.some(i => newPath.startsWith(i.page))
  devicesOpen.value = devicesChildren.value.some(i => newPath.startsWith(i.page))
})
</script>

<style scoped>
.font-heading {
  font-family: var(--font-heading);
}
</style>