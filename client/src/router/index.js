import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'

import DashboardView from '../views/DashboardView.vue'
import OrganismsView from '../views/OrganismsView.vue'
import ErrorPage from '../views/ErrorView.vue'
import KingdomsView from "../views/KingdomsView.vue"
import LoginComponent from '../components/service/login.vue'
import UserProfileView from "../views/UserProfileView.vue"
import ClassesView from "../views/ClassesView.vue"
import FamiliesView from "../views/FamiliesView.vue"
import SpeciesView from "../views/SpeciesView.vue"
import GeneraView from "../views/GeneraView.vue"
import SubspeciesView from "../views/SubspeciesView.vue"
import DietTypesView from '../views/DietTypesView.vue'
import HabitatTypesView from '../views/HabitatTypesView.vue'
import ClimateZonesView from '../views/ClimateZonesView.vue'
import ActivityPatternsView from '../views/ActivityPatternsView.vue'
import ReproductionTypesView from '../views/ReproductionTypesView.vue'
import DifficultyLevelsView from '../views/DifficultyLevelsView.vue'
import LocationsView from "../views/LocationsView.vue"
import DevicesView from "../views/DevicesView.vue"
import LocationsTypesView from "../views/LocationTypesView.vue"
import CoordinateTypesView from "../views/CoordinateSystemsView.vue"
import DeviceStatusesView from "../views/DeviceStatusesView.vue"
import DeviceTypesView from "../views/DeviceTypesView.vue"
import CommunicationProtocolsView from "../views/CommunicationProtocolsView.vue"
import DeviceParametersView from "../views/DeviceParametersView.vue"
import DeviceMetricsView from "../views/DeviceMetricsView.vue";


const routes = [
    { path: '/', name: 'Login', component: LoginComponent },
    { path: '/dashboard', name: 'dashboard', component: DashboardView, meta: { title: 'Панель управления', requiresAuth: true } },
    { path: '/profile', name: 'profile', component: UserProfileView, meta: { title: 'Профиль пользователя', requiresAuth: true } },

    //Справочники
    { path: '/organisms', name: 'organisms', component: OrganismsView, meta: { title: 'Каталог организмов', requiresAuth: true } },
    { path: '/kingdoms', name: 'kingdoms', component: KingdomsView, meta: { title: 'Управление царствами', requiresAuth: true } },
    { path: '/classes', name: 'classes', component: ClassesView, meta: { title: 'Управление классами', requiresAuth: true } },
    { path: '/families', name: 'families', component: FamiliesView, meta: { title: 'Управление семействами', requiresAuth: true } },
    { path: '/genera', name: 'genera', component: GeneraView, meta: { title: 'Управление родами', requiresAuth: true } },
    { path: '/species', name: 'species', component: SpeciesView, meta: { title: 'Управление видами', requiresAuth: true } },
    { path: '/subspecies', name: 'subspecies', component: SubspeciesView, meta: { title: 'Управление подвидами', requiresAuth: true } },
    { path: '/diet-types', name: 'dietTypes', component: DietTypesView, meta: { title: 'Типы питания', requiresAuth: true } },
    { path: '/habitat-types', name: 'habitatTypes', component: HabitatTypesView, meta: { title: 'Типы сред обитания', requiresAuth: true } },
    { path: '/climate-zones', name: 'climateZones', component: ClimateZonesView, meta: { title: 'Климатические зоны', requiresAuth: true } },
    { path: '/activity-patterns', name: 'activityPatterns', component: ActivityPatternsView, meta: { title: 'Шаблоны активности', requiresAuth: true } },
    { path: '/reproduction-types', name: 'reproductionTypes', component: ReproductionTypesView, meta: { title: 'Типы размножения', requiresAuth: true } },
    { path: '/difficulty-levels', name: 'difficultyLevels', component: DifficultyLevelsView, meta: { title: 'Уровни сложности ухода', requiresAuth: true } },
    { path: '/locations/:locationId', name: 'locations', component: LocationsView, meta: { title: 'Локации', requiresAuth: true } , props: true},
    { path: '/locations', name: 'Alllocations', component: LocationsView, meta: { title: 'Локации', requiresAuth: true } },
    { path: '/devices/:locationId', name: 'devices', component: DevicesView, meta: { title: 'Устройства', requiresAuth: true } , props: true},
    { path: '/devices', name: 'Alldevices', component: DevicesView, meta: { title: 'Устройства', requiresAuth: true } },
    { path: '/locationtypes', name: 'locationtypes', component: LocationsTypesView, meta: { title: 'Типы локации', requiresAuth: true } },
    { path: '/coordinate_types', name: 'coordinate_types', component: CoordinateTypesView, meta: { title: 'Системы координат', requiresAuth: true } },
    { path: '/devices_statuses', name: 'devices_statuses', component: DeviceStatusesView, meta: { title: 'Статусы устройств', requiresAuth: true } },
    { path: '/devices_types', name: 'devices_types', component: DeviceTypesView, meta: { title: 'Типы устройств', requiresAuth: true } },
    { path: '/devices_networkProtocols', name: 'devices_networkProtocols', component: CommunicationProtocolsView, meta: { title: 'Протоколы устройств', requiresAuth: true } },
    { path: '/devices_parameters', name: 'devices_parameters', component: DeviceParametersView, meta: { title: 'Возможные параметры устройств', requiresAuth: true } },
    { path: '/devices_metrics', name: 'devices_metrics', component: DeviceMetricsView, meta: { title: 'Метрики', requiresAuth: true } },

    //Отбивка несуществующих ссылок
    { path: '/:pathMatch(.*)*', name: 'not-found', component: ErrorPage, props: { errorMessage: 'Страница не найдена' } }
]

const router = createRouter({
    history: createWebHistory(),
    routes,
})

router.beforeEach((to, from, next) => {
    const authStore = useAuthStore()

    if (to.meta.requiresAuth && !authStore.isAuthenticated) {
        next('/')
    } else if (to.path === '/' && authStore.isAuthenticated) {
        next('/dashboard')
    } else {
        next()
    }
})

export default router
