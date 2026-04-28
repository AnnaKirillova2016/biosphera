<template>
  <v-card variant="elevated" class="h-100">
    <v-card-title class="d-flex justify-space-between align-center">
      <span class="text-h6 font-heading">ПРЯМАЯ ТРАНСЛЯЦИЯ</span>
      <div>
        <v-btn icon size="small" @click="prevCamera" variant="text">
          <v-icon>mdi-chevron-left</v-icon>
        </v-btn>
        <v-btn icon size="small" @click="nextCamera" variant="text">
          <v-icon>mdi-chevron-right</v-icon>
        </v-btn>
      </div>
    </v-card-title>

    <v-card-text>
      <div class="video-placeholder">
        [Потоковое видео]
        <div class="text-caption mt-2 font-mono">{{ currentCamera.name }} • Камера {{ currentCamera.camera }}</div>
      </div>

      <div class="d-flex justify-space-between align-center mt-4 pt-3 border-t">
        <div class="text-caption">
          <span class="font-weight-medium primary--text">{{ currentCamera.name }}</span>
          • Камера {{ currentCamera.camera }}
        </div>
        <div class="text-caption text-medium-emphasis font-mono">15 FPS • 1080p</div>
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup>
import { ref, computed } from 'vue'

const cameras = ref([
  { name: 'Теплица "Урожай-2"', camera: '#3' },
  { name: 'Курятник №3', camera: '#1' },
  { name: 'Гидропоника "Зелень"', camera: '#2' },
  { name: 'Оазис-У #05', camera: '#4' },
  { name: 'Центральный коридор', camera: '#5' }
])

const currentCameraIndex = ref(0)
const currentCamera = computed(() => cameras.value[currentCameraIndex.value])

function prevCamera() {
  currentCameraIndex.value = (currentCameraIndex.value - 1 + cameras.value.length) % cameras.value.length
}

function nextCamera() {
  currentCameraIndex.value = (currentCameraIndex.value + 1) % cameras.value.length
}
</script>

<style scoped>
.font-heading {
  font-family: var(--font-heading);
}
.font-mono {
  font-family: var(--font-mono);
}
.h-100 {
  height: 100%;
}
</style>