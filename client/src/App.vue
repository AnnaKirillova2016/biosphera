<template>
  <v-app>
    <router-view />

  </v-app>
</template>

<script setup>
import { onMounted } from 'vue'


// Установка пользовательских стилей
onMounted(() => {
  document.documentElement.style.setProperty('--font-main', "'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif")
  document.documentElement.style.setProperty('--font-mono', "'Roboto Mono', 'Courier New', Consolas, monospace")
  document.documentElement.style.setProperty('--font-heading', "'Roboto Slab', Georgia, 'Times New Roman', serif")
})
</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=Roboto+Mono:wght@400;500;700&family=Roboto+Slab:wght@400;500;700&family=Roboto:wght@300;400;500;700&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/* Определяем CSS переменные с fallback значениями */
:root {
  --font-main: 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
  --font-mono: 'Roboto Mono', 'Courier New', Consolas, Monaco, 'Andale Mono', 'Ubuntu Mono', monospace;
  --font-heading: 'Roboto Slab', Georgia, 'Times New Roman', Times, serif;

  --v-theme-surface-variant: #e8f5e9;
  --v-theme-on-surface: #e8f5e9;
  --v-theme-outline: #eeeeee;
  --color-text-accent: #2e7b32
}

body {
  font-family: var(--font-main), -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  background-color: #ffffff;
  color: #263238;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.chart-placeholder {
  height: 150px;
  background-color: rgba(var(--v-theme-surface-variant), 0.3);
  border-radius: 8px;
  border: 1px solid rgba(var(--v-theme-outline), 0.2);
  color: rgba(var(--v-theme-on-surface), 0.5);
  font-family: var(--font-mono), 'Courier New', monospace;
  display: flex;
  align-items: center;
  justify-content: center;
}

.video-placeholder {
  height: 180px;
  background-color: rgba(var(--v-theme-surface-variant), 0.5);
  border-radius: 8px;
  border: 1px solid rgba(var(--v-theme-outline), 0.2);
  color: rgba(var(--v-theme-on-surface), 0.5);
  font-family: var(--font-mono), 'Courier New', monospace;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
}

.border-t {
  border-top: 1px solid rgba(var(--v-theme-outline), 0.1);
}

.text-overline {
  letter-spacing: 0.1666666667em !important;
  line-height: 2rem !important;
}

/* Классы для удобного использования шрифтов в компонентах */
.font-main {
  font-family: var(--font-main), -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

.font-mono {
  font-family: var(--font-mono), 'Courier New', monospace;
}

.font-heading {
  font-family: var(--font-heading), Georgia, 'Times New Roman', serif;
}
</style>