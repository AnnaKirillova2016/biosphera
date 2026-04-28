<template>
  <v-card variant="elevated" class="mt-6" color="#2e7b32">
    <v-card-title class="d-flex justify-space-between align-center">
      <span class="text-h6 font-heading">СТАТИСТИКА ЗА МЕСЯЦ</span>
      <span class="text-caption text-medium-emphasis font-mono">Октябрь 2024</span>
    </v-card-title>

    <v-table density="compact">
      <thead>
      <tr>
        <th>Показатель</th>
        <th>Текущий</th>
        <th>Прошлый месяц</th>
        <th>Изменение</th>
      </tr>
      </thead>
      <tbody>
      <tr v-for="row in monthlyStats" :key="row.metric">
        <td>{{ row.metric }}</td>
        <td class="font-weight-medium">{{ row.current }}</td>
        <td class="text-medium-emphasis">{{ row.previous }}</td>
        <td>
          <v-chip :color="row.changeColor" size="small" variant="flat">
            {{ row.change }}
          </v-chip>
        </td>
      </tr>
      </tbody>
    </v-table>
  </v-card>
</template>

<script setup>
import { ref } from 'vue'

const monthlyStats = ref([
  { metric: 'Общая урожайность', current: '124.7 кг', previous: '108.3 кг', change: '+15.1%', changeColor: 'success' },
  { metric: 'Расход воды', current: '3,842 л', previous: '4,125 л', change: '-6.9%', changeColor: 'success' },
  { metric: 'Энергопотребление', current: '2,415 кВт·ч', previous: '2,308 кВт·ч', change: '+4.6%', changeColor: 'error' },
  { metric: 'Производительность', current: '94.2%', previous: '91.8%', change: '+2.6%', changeColor: 'success' },
  { metric: 'КПД систем', current: '87.4%', previous: '85.1%', change: '+2.7%', changeColor: 'success' },
])
</script>

<style scoped>
.font-heading {
  font-family: var(--font-heading);
}
.font-mono {
  font-family: var(--font-mono);
}
</style>