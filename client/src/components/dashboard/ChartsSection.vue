<template>
  <v-card variant="outlined" color="#2e7b32" dark>
    <v-card-title class="d-flex justify-space-between align-center">
      <span class="text-h6 font-heading">ПРОИЗВОДИТЕЛЬНОСТЬ</span>
      <v-btn-toggle v-model="chartPeriod" color="primary" variant="outlined" density="compact">
        <v-btn value="week">Неделя</v-btn>
        <v-btn value="month">Месяц</v-btn>
        <v-btn value="year">Год</v-btn>
      </v-btn-toggle>
    </v-card-title>

    <v-card-text>
      <v-row>
        <!-- Урожайность -->
        <v-col cols="12" md="6">
          <v-card variant="elevated" class="pa-3" dark>
            <div class="d-flex justify-space-between align-center mb-3">
              <span class="text-body-1 font-weight-medium">Урожайность</span>
              <span class="text-body-1 font-weight-bold text-primary">+12.4%</span>
            </div>

            <v-sheet color="prime" class="mb-3">
              <v-sparkline
                  :model-value="yieldData1"
                  auto-draw
                  height="100"
                  padding="24"
                  stroke-linecap="round"
                  smooth
                  color="black"
              >
                <template v-slot:label="item">
                  {{ item.value }}
                </template>
              </v-sparkline>
              <v-sparkline style="margin-top: -165px"
                  :model-value="yieldData2"
                  auto-draw
                  height="100"
                  padding="24"
                  stroke-linecap="round"
                  smooth
                  color="#2e7b32"
                  />


            </v-sheet>

            <div class="d-flex justify-center mt-5">
              <v-chip size="small" class="mx-1" variant="flat" color="#2e7b32">
                <span class="mr-1">●</span>Текущая
              </v-chip>
              <v-chip size="small" class="mx-1" variant="outlined">
                <span class="mr-1 text-medium-emphasis">●</span>Прошлая
              </v-chip>
            </div>
          </v-card>
        </v-col>

        <!-- Эффективность расхода воды -->
        <v-col cols="12" md="6">
          <v-card variant="elevated" class="pa-3" dark>
            <div class="d-flex justify-space-between align-center mb-3">
              <span class="text-body-1 font-weight-medium">Эффективность расхода воды</span>
              <span class="text-body-1 font-weight-bold text-primary">94%</span>
            </div>

            <v-sheet color="prime" class="mb-3">
              <v-sparkline
                  :model-value="waterEfficiencyData1"
                  type="bar"
                  auto-draw
                  height="100"
                  padding="24"
                  smooth
                  color="info"
              >
                <template v-slot:label="item">
                  {{ item.value }}%
                </template>
              </v-sparkline>
              <v-sparkline style="margin-top: -165px; margin-left: 6px;margin-right: -6px"
                  :model-value="waterEfficiencyData2"
                  type="bar"
                  auto-draw
                  height="100"
                  padding="24"
                  smooth
                  color="warning"
                  max="100"
                  min="0"
              />
            </v-sheet>

            <div class="d-flex justify-center mt-5">
              <v-chip size="small" class="mx-1" color="info" variant="flat">
                <span class="mr-1">●</span>Использование
              </v-chip>
              <v-chip size="small" class="mx-1" color="warning" variant="flat">
                <span class="mr-1">●</span>Экономия
              </v-chip>
            </div>
          </v-card>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script setup>
import { ref, watch } from 'vue'

const chartPeriod = ref('week')

// Две линии: [текущая, прошлая]
const yieldData1 = ref([12, 15, 18, 14, 20, 22, 19]) // текущая
const yieldData2 = ref([10, 13, 15, 12, 17, 19, 18]  // прошлая
)

const waterEfficiencyData1 = ref([80, 85, 90, 95, 92, 94, 96]) // использование
const waterEfficiencyData2 = ref([20, 15, 10, 5, 8,6, 4])

watch(chartPeriod, (newPeriod) => {
  console.log('Переключение на период:', newPeriod)
  // Обновляем данные случайно для обеих линий
  yieldData1.value = Array.from({ length: 7 }, () => Math.floor(12 + Math.random() * 15))
  yieldData2.value = Array.from({ length: 7 }, () => Math.floor(12 + Math.random() * 15))
  waterEfficiencyData1.value = Array.from({ length: 7 }, () => Math.floor(80 + Math.random() * 20))
  waterEfficiencyData2.value = Array.from({ length: 7 }, () => Math.floor(0 + Math.random() * 25))

})
</script>

<style scoped>
.font-heading {
  font-family: var(--font-heading);
}
</style>