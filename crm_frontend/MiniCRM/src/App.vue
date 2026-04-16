<template>
  <v-app theme="crmDark" class="app">
    <template v-if="isAuthenticated">
      <AppNavbar />
      <div class="app-body">
        <AppSidebar />
        <main class="app-content">
          <RouterView />
        </main>
      </div>
    </template>
    <template v-else>
      <RouterView />
    </template>
  </v-app>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import { storeToRefs } from 'pinia'
import AppNavbar from '@/components/layout/AppNavbar.vue'
import AppSidebar from '@/components/layout/AppSidebar.vue'

const authStore = useAuthStore()
const { isAuthenticated } = storeToRefs(authStore)
</script>
