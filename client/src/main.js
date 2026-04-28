import { createApp } from 'vue'
import { createVuetify } from 'vuetify'
import { createPinia } from 'pinia'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import Toast from 'vue-toast-notification'
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import 'vue-toast-notification/dist/theme-bootstrap.css'
import router from './router/index.js'

import App from './App.vue'

const pinia = createPinia()

// Настройка Vuetify
const vuetify = createVuetify({
    components,
    directives,
    theme: {
        defaultTheme: 'light',
        themes: {
            light: {
                colors: {
                    primary: '#2e7d32', // Основной зеленый
                    secondary: '#4caf50', // Светло-зеленый
                    background: '#ffffff',
                    surface: '#f8f9fa',
                    'surface-variant': '#e8f5e9',
                    error: '#d32f2f',
                    warning: '#e65100',
                    info: '#1976d2',
                    success: '#2e7d32'
                }
            }
        }
    }
})

// Настройка роутера

const app = createApp(App)
app.use(vuetify)
app.use(pinia)
app.use(router)
app.use(Toast)
app.mount('#app')