<template>
  <nav class="navbar">
    <div class="navbar-brand">
      <div class="logo-icon">
        <svg viewBox="0 0 20 20" fill="none">
          <rect x="3" y="3" width="6" height="6" rx="1.5" fill="white" opacity="0.9"/>
          <rect x="11" y="3" width="6" height="6" rx="1.5" fill="white" opacity="0.5"/>
          <rect x="3" y="11" width="6" height="6" rx="1.5" fill="white" opacity="0.5"/>
          <rect x="11" y="11" width="6" height="6" rx="1.5" fill="white" opacity="0.7"/>
        </svg>
      </div>
      <span class="logo-text">Mini CRM</span>
    </div>

    <div class="navbar-user">
      <span class="navbar-username">{{ user?.nombre }}</span>
      <span class="navbar-role" :class="user?.role === 'ADMIN' ? 'role-admin' : 'role-user'">
        {{ user?.role === 'ADMIN' ? 'Admin' : 'Usuario' }}
      </span>
      <button class="btn-logout" @click="handleLogout">Cerrar sesión</button>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const { user } = storeToRefs(authStore)
const router = useRouter()

function handleLogout() {
  authStore.logout()
  router.push({ name: 'Login' })
}
</script>
