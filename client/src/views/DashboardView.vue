<template>

  <div>
    <dashboard-header height="120"  @toggle-notifications="notificationsDrawer = !notificationsDrawer" />

    <notifications-sidebar v-model="notificationsDrawer" />

    <v-main class="ma-4">

      <v-container fluid>
        <v-row>
          <!-- Сайдбар -->
          <v-col cols="12" md="3" lg="2">
            <dashboard-sidebar />
          </v-col>

          <!-- Основной контент -->
          <v-col cols="12" md="9" lg="10">
            <stats-cards />

            <v-row class="mt-6">
              <!-- Левая колонка -->
              <v-col cols="12" lg="8">
                <modules-grid class="mb-6" />
                <charts-section class="mb-6" />
                <monthly-stats />
              </v-col>

              <!-- Правая колонка -->
              <v-col cols="12" lg="4">
                <video-panel />
              </v-col>
            </v-row>
          </v-col>
        </v-row>
      </v-container>
    </v-main>

    <dashboard-footer />
  </div>
  <popup-notifications />
</template>

<script setup>
import { ref } from 'vue'
import DashboardHeader from '@/components/dashboard/Header.vue'
import DashboardSidebar from '@/components/dashboard/Sidebar.vue'
import DashboardFooter from '@/components/dashboard/Footer.vue'
import StatsCards from '@/components/dashboard/StatsCards.vue'
import ModulesGrid from '@/components/dashboard/ModulesGrid.vue'
import ChartsSection from '@/components/dashboard/ChartsSection.vue'
import MonthlyStats from '@/components/dashboard/MonthlyStats.vue'
import VideoPanel from '@/components/dashboard/VideoPanel.vue'
import NotificationsSidebar from '@/components/notifications/NotificationsSidebar.vue'
import PopupNotifications from "../components/notifications/PopupNotifications.vue";

const notificationsDrawer = ref(false)
</script>