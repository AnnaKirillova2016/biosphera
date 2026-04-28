// stores/auth.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '@/api/axios'

function safeParse(v) {
    try { return JSON.parse(v) } catch { return null }
}

export const useAuthStore = defineStore('auth', () => {

    // ---------------- STATE ----------------
    const token = ref(localStorage.getItem('auth_token') || null)
    const refreshToken = ref(localStorage.getItem('refresh_token') || null)
    const user = ref(safeParse(localStorage.getItem('auth_user')) || null)

    const roles = ref(safeParse(localStorage.getItem('auth_roles')) || [])
    const permissions = ref(safeParse(localStorage.getItem('auth_permissions')) || [])

    const isAuthenticated = computed(() => !!token.value)

    const isSystemAdmin = computed(() =>
        roles.value.some(r => r.name === 'Администратор')
    )

    // ---------------- HELPERS ----------------
    const saveToStorage = () => {
        localStorage.setItem('auth_user', JSON.stringify(user.value))
        localStorage.setItem('auth_roles', JSON.stringify(roles.value))
        localStorage.setItem('auth_permissions', JSON.stringify(permissions.value))
    }

    const setTokens = (access, refresh) => {
        token.value = access
        refreshToken.value = refresh
        localStorage.setItem('auth_token', access)
        localStorage.setItem('refresh_token', refresh)
    }

    // ---------------- RBAC CORE ----------------
    const hasPermission = (code) => {
        if (isSystemAdmin.value) return true
        return permissions.value.includes(code)
    }

    const loadRolesAndPermissions = async () => {
        // 1. роли текущего пользователя
        const { data: userRoles } = await api.get('/users/me/roles')
        roles.value = userRoles

        // 2. permissions по ролям
        const permSet = new Set()

        for (const role of roles.value) {
            const { data } = await api.get(`/roles/${role.id}/permissions`)
            data.forEach(p => permSet.add(p.code))
        }

        permissions.value = Array.from(permSet)
        saveToStorage()
    }

    // ---------------- AUTH ----------------
    const login = async (credentials) => {
        const { data } = await api.post('/auth/login', credentials)

        setTokens(data.accessToken, data.refreshToken)
        user.value = data.user

        await loadRolesAndPermissions()
    }

    const logout = () => {
        token.value = null
        refreshToken.value = null
        user.value = null
        roles.value = []
        permissions.value = []

        localStorage.removeItem('auth_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('auth_user')
        localStorage.removeItem('auth_roles')
        localStorage.removeItem('auth_permissions')
    }

    // если страница обновилась — подгружаем права снова
    const initAuth = async () => {
        if (token.value && user.value) {
            await loadRolesAndPermissions()
        }
    }

    return {
        token,
        refreshToken,
        user,
        roles,
        permissions,
        isAuthenticated,
        isSystemAdmin,

        login,
        logout,
        initAuth,
        hasPermission
    }
})
