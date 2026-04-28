<template>
  <v-card>
    <v-card-title>
      <v-icon icon="mdi-chart-line" class="mr-2"></v-icon>
      Датчики температуры
    </v-card-title>
    <v-card-text>
      <VueApexCharts
          :options="chartOptions"
          :series="series"
          height="350"
      />
    </v-card-text>
  </v-card>
</template>

<script setup>
import VueApexCharts from 'vue3-apexcharts'
import { ref, onMounted } from 'vue'

const series = ref([
  {
    name: 'Температура',
    data: [25, 26, 27, 28, 29, 30, 31]
  }
])

const chartOptions = ref({
  chart: {
    type: 'line',
    toolbar: {
      show: true
    }
  },
  colors: ['#2196F3'],
  stroke: {
    curve: 'smooth',
    width: 3
  },
  xaxis: {
    categories: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
  },
  tooltip: {
    theme: 'dark'
  }
})

// Симуляция данных с датчиков
onMounted(() => {
  setInterval(() => {
    const newData = series.value[0].data.map(temp =>
        temp + (Math.random() - 0.5) * 2
    )
    series.value = [{
      name: 'Температура',
      data: newData
    }]
  }, 5000)
})
</script>