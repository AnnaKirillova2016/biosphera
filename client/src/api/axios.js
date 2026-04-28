import axios from 'axios'
import { useAuthStore } from '@/stores/auth'

export const api = axios.create({
    baseURL: 'http://localhost:3000',
    withCredentials: true
})

// Request interceptor: всегда ставим токен из store
api.interceptors.request.use(config => {
    const auth = useAuthStore()
    if (auth.token) {
        config.headers.Authorization = `Bearer ${auth.token}`
    }
    return config
})

// Response interceptor: ловим 401, пробуем refresh
api.interceptors.response.use(
    res => res,
    async err => {
        const auth = useAuthStore()
        const original = err.config

        // Если 401 и ещё не пробовали повтор
        if (err.response?.status === 401 && !original._retry && auth.refreshToken) {
            original._retry = true
            try {
                const { data } = await api.post('/auth/refresh', {
                    refreshToken: auth.refreshToken
                })

                // Сохраняем новые токены через setTokens (в store и localStorage)
                auth.setTokens(data.accessToken, data.refreshToken)

                // Повторяем оригинальный запрос с новым токеном
                original.headers.Authorization = `Bearer ${data.accessToken}`
                return api(original)
            } catch (e) {
                auth.logout() // если refresh не удался
                return Promise.reject(e)
            }
        }

        return Promise.reject(err)
    }
)
