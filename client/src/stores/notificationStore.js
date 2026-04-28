import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '@/api/axios'

export const useNotificationsStore = defineStore('notifications', () => {
    const notifications = ref([])

    const unreadCount = computed(() =>
        notifications.value.filter(n => !n.is_read).length
    )

    async function loadAll() {
        try {
            // просто делаем GET без ручной установки Authorization
            const { data } = await api.get('/notifications/my/all')
            notifications.value = data
        } catch (err) {
            console.error('Ошибка загрузки уведомлений', err)
        }
    }

    async function loadUnreadNotifications() {
        try {
            // просто делаем GET без ручной установки Authorization
            const { data } = await api.get('/notifications/my/')
            return data
        } catch (err) {
            console.error('Ошибка загрузки уведомлений', err)
        }
    }

    async function markAsRead(id) {
        try {
            await api.patch(`/notifications/${id}/read`)
            const n = notifications.value.find(n => n.id === id)
            if (n) n.is_read = 1
        } catch (err) {
            console.error('Ошибка отметки уведомления как прочитанного', err)
        }
    }

    return {
        notifications,
        unreadCount,
        loadAll,
        loadUnreadNotifications,
        markAsRead
    }
})
