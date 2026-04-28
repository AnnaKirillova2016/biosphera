import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import { aliases, mdi } from 'vuetify/iconsets/mdi-svg'

import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'

// Кастомная тема
const biospheraTheme = {
    dark: false,
    colors: {
        background: '#F5F7FA',
        surface: '#FFFFFF',
        primary: '#1867C0',
        'primary-darken-1': '#0D47A1',
        secondary: '#5CBBF6',
        'secondary-darken-1': '#0288D1',
        error: '#D32F2F',
        info: '#2196F3',
        success: '#4CAF50',
        warning: '#FF9800',
        accent: '#FF4081',

        // Дополнительные цвета для дашборда
        'biosphera-green': '#00C853',
        'biosphera-blue': '#2979FF',
        'biosphera-purple': '#7C4DFF',
        'biosphera-amber': '#FFC400',
        'biosphera-cyan': '#00BCD4',
    }
}

export default createVuetify({
    components,
    directives,
    icons: {
        defaultSet: 'mdi',
        aliases,
        sets: { mdi }
    },
    theme: {
        defaultTheme: 'biospheraTheme',
        themes: {
            biospheraTheme,
        },
        variations: {
            colors: ['primary', 'secondary', 'error', 'info', 'success', 'warning'],
            lighten: 3,
            darken: 3,
        }
    },
    defaults: {
        global: {
            ripple: true,
        },
        VAppBar: {
            elevation: 4,
            color: 'primary',
        },
        VBtn: {
            rounded: 'lg',
            color: 'primary',
        },
        VCard: {
            rounded: 'lg',
            elevation: 2,
        },
        VTextField: {
            variant: 'outlined',
            density: 'comfortable',
        },
        VSelect: {
            variant: 'outlined',
            density: 'comfortable',
        },
    }
})