<template>
  <v-card variant="outlined" color="#2e7b32">
    <v-card-title class="d-flex justify-space-between align-center">
      <span class="text-h6 font-heading">МОДУЛИ</span>
      <v-btn color="primary" prepend-icon="mdi-plus" variant="flat" size="small">
        Добавить
      </v-btn>
    </v-card-title>

    <v-card-text>
      <v-row>
        <v-col cols="12" sm="6" v-for="module in modules" :key="module.id">
          <v-card
              variant="elevated"
              hover
              @click="selectModule(module)"
              class="module-card"
          >
            <v-card-item>
              <div class="d-flex align-center">
                <v-avatar :color="module.statusColor" size="40" class="mr-3">
                  <v-icon :icon="module.icon" color="white"></v-icon>
                </v-avatar>
                <div>
                  <v-card-title class="text-body-1 pa-0">{{ module.title }}</v-card-title>
                  <v-card-subtitle class="pa-0 font-mono">{{ module.subtitle }}</v-card-subtitle>
                </div>
                <v-spacer></v-spacer>
                <v-badge :color="module.status" dot inline></v-badge>
              </div>
            </v-card-item>

            <v-card-text class="pt-2">
              <v-row>
                <v-col cols="6" v-for="data in module.data" :key="data.label">
                  <div class="text-caption text-medium-emphasis">{{ data.label }}</div>
                  <div class="text-body-2 font-weight-medium">{{ data.value }}</div>
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script setup>
import { ref } from 'vue'

const modules = ref([
  {
    id: 1,
    title: 'Оазис-У #05',
    subtitle: 'Monstera Deliciosa',
    icon: 'mdi-flower-poppy',
    status: 'success',
    statusColor: 'green-lighten-1',
    data: [
      { label: 'Темп.', value: '24.1°C' },
      { label: 'Влаг.', value: '78%' },
      { label: 'Освещ.', value: '65%' },
      { label: 'Полив', value: '2ч' }
    ]
  },
  {
    id: 2,
    title: 'Теплица "Урожай-2"',
    subtitle: 'Томаты, Огурцы',
    icon: 'mdi-leaf',
    status: 'success',
    statusColor: 'green',
    data: [
      { label: 'CO₂', value: '420 ppm' },
      { label: 'Свет', value: '12к люкс' },
      { label: 'Урожай', value: '87%' },
      { label: 'Статус', value: 'Цветение' }
    ]
  },
  {
    id: 3,
    title: 'Курятник №3',
    subtitle: 'Поголовье: 24',
    icon: 'mdi-egg',
    status: 'warning',
    statusColor: 'orange',
    data: [
      { label: 'Темп.', value: '19.5°C' },
      { label: 'Влаг.', value: '45%' },
      { label: 'Корма', value: '18%' },
      { label: 'Яйца', value: '21 шт.' }
    ]
  },
  {
    id: 4,
    title: 'Гидропоника "Зелень"',
    subtitle: 'Салат, Базилик',
    icon: 'mdi-water',
    status: 'success',
    statusColor: 'blue',
    data: [
      { label: 'pH', value: '6.2' },
      { label: 'EC', value: '1.8 мСм' },
      { label: 'Темп.', value: '22°C' },
      { label: 'Цикл', value: 'День 14' }
    ]
  }
])

function selectModule(module) {
  console.log('Выбран модуль:', module.title)
  // Здесь можно добавить логику открытия детальной информации
}
</script>

<style scoped>
.font-mono {
  font-family: var(--font-mono);
}
.font-heading {
  font-family: var(--font-heading);
}

</style>