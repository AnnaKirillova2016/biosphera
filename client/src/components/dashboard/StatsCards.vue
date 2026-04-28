<template>
  <v-row>
    <v-col cols="12" sm="6" md="3" v-for="stat in stats" :key="stat.label">
      <v-card variant="elevated" class="pa-4 h-100 rounded-lg">
        <div class="text-caption text-medium-emphasis text-uppercase font-mono">{{ stat.label }}</div>
        <div class="d-flex align-baseline mt-1">
          <span class="text-h5 font-weight-bold font-heading">{{ stat.value }}</span>
          <span class="text-body-2 text-primary ml-1">{{ stat.unit }}</span>
        </div>
        <div :class="`text-caption d-flex align-center mt-1 ${stat.trendClass}`">
          <v-icon :icon="stat.trendIcon" size="small" class="mr-1"></v-icon>
          <span>{{ stat.trend }}</span>
        </div>
      </v-card>
    </v-col>
  </v-row>
</template>

<script setup>
import { ref } from 'vue'

const stats = ref([
  {
    label: 'Активных модулей',
    value: '47',
    unit: 'ед.',
    trend: '+2',
    trendIcon: 'mdi-trending-up',
    trendClass: 'text-success'
  },
  {
    label: 'Средняя температура',
    value: '23.4',
    unit: '°C',
    trend: '+0.8°',
    trendIcon: 'mdi-trending-up',
    trendClass: 'text-success'
  },
  {
    label: 'Потребление воды',
    value: '124.7',
    unit: 'л/сут',
    trend: '-5%',
    trendIcon: 'mdi-trending-down',
    trendClass: 'text-error'
  },
  {
    label: 'Эффективность',
    value: '94',
    unit: '%',
    trend: '+2%',
    trendIcon: 'mdi-trending-up',
    trendClass: 'text-success'
  },
])
</script>

<style scoped>
.font-mono {
  font-family: var(--font-mono);
}
.font-heading {
  font-family: var(--font-heading);
}
.h-100 {
  height: 100%;
}
</style>