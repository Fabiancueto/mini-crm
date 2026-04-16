<template>
  <div class="dashboard">
    <div class="dashboard-header">
      <h1 class="page-title">Dashboard</h1>
      <p class="page-subtitle">Bienvenido, {{ user?.nombre }}. Aquí tienes un resumen del sistema.</p>
    </div>

    <div class="stats-grid">
      <!-- Total Clientes -->
      <div class="stat-card">
        <div class="stat-icon stat-icon-indigo">
          <svg viewBox="0 0 20 20" fill="currentColor">
            <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"/>
          </svg>
        </div>
        <div class="stat-body">
          <span class="stat-value">{{ loadingStats ? '—' : totalClientes }}</span>
          <span class="stat-label">Total Clientes</span>
        </div>
      </div>

      <!-- Órdenes Creadas -->
      <div class="stat-card">
        <div class="stat-icon stat-icon-blue">
          <svg viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clip-rule="evenodd"/>
          </svg>
        </div>
        <div class="stat-body">
          <span class="stat-value">{{ loadingStats ? '—' : totalCreadas }}</span>
          <span class="stat-label">Órdenes Creadas</span>
        </div>
      </div>

      <!-- Órdenes Pagadas -->
      <div class="stat-card">
        <div class="stat-icon stat-icon-green">
          <svg viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
          </svg>
        </div>
        <div class="stat-body">
          <span class="stat-value">{{ loadingStats ? '—' : totalPagadas }}</span>
          <span class="stat-label">Órdenes Pagadas</span>
        </div>
      </div>

      <!-- Órdenes Canceladas -->
      <div class="stat-card">
        <div class="stat-icon stat-icon-red">
          <svg viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
          </svg>
        </div>
        <div class="stat-body">
          <span class="stat-value">{{ loadingStats ? '—' : totalCanceladas }}</span>
          <span class="stat-label">Órdenes Canceladas</span>
        </div>
      </div>
    </div>

    <div class="quick-links">
      <h2 class="section-title">Accesos rápidos</h2>
      <div class="links-row">
        <RouterLink to="/customers" class="quick-link-card">
          <svg viewBox="0 0 20 20" fill="currentColor">
            <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"/>
          </svg>
          Ver clientes
        </RouterLink>
        <RouterLink to="/customers/new" class="quick-link-card">
          <svg viewBox="0 0 20 20" fill="currentColor">
            <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z"/>
          </svg>
          Nuevo cliente
        </RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { storeToRefs } from 'pinia'
import api from '@/api/axios'

const authStore = useAuthStore()
const { user } = storeToRefs(authStore)

const loadingStats = ref(true)
const totalClientes = ref(0)
const totalCreadas = ref(0)
const totalPagadas = ref(0)
const totalCanceladas = ref(0)

onMounted(async () => {
  try {
    const [customersRes, ordersRes] = await Promise.all([
      api.get('/customers', { params: { page: 1 } }),
      api.get('/orders')
    ])
    totalClientes.value = customersRes.data.total

    const orders = ordersRes.data
    totalCreadas.value = orders.filter(o => o.estatus === 'CREADA').length
    totalPagadas.value = orders.filter(o => o.estatus === 'PAGADA').length
    totalCanceladas.value = orders.filter(o => o.estatus === 'CANCELADA').length
  } catch {
    // Silently fail — metrics will show 0
  } finally {
    loadingStats.value = false
  }
})
</script>

<style scoped>
.dashboard { max-width: 960px; }
.dashboard-header { margin-bottom: 2rem; }

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-bottom: 2.5rem;
}

.stat-card {
  background: #272729;
  border: 1px solid rgba(135,135,135,0.15);
  border-radius: 12px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1.25rem;
  transition: border-color 0.2s, box-shadow 0.2s;
  box-shadow: 0 1px 6px rgba(0,0,0,0.25);
}
.stat-card:hover { border-color: #00BBC9; box-shadow: 0 2px 16px rgba(0,187,201,0.15); }

.stat-icon {
  width: 52px; height: 52px; border-radius: 12px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.stat-icon svg { width: 24px; height: 24px; }
.stat-icon-indigo { background: rgba(0,187,201,0.12); color: #00BBC9; }
.stat-icon-blue   { background: rgba(0,116,124,0.2); color: #00747C; }
.stat-icon-green  { background: rgba(0,200,100,0.1); color: #00c878; }
.stat-icon-red    { background: rgba(224,85,85,0.1); color: #e05555; }

.stat-body { display: flex; flex-direction: column; gap: 4px; }
.stat-value { font-size: 2rem; font-weight: 800; color: #00BBC9; line-height: 1; }
.stat-label { font-size: 0.8rem; color: #878787; font-weight: 500; }

.section-title { font-size: 1rem; font-weight: 600; color: #878787; margin-bottom: 0.75rem; }
.links-row { display: flex; gap: 1rem; flex-wrap: wrap; }
.quick-link-card {
  display: flex; align-items: center; gap: 8px;
  background: #272729; border: 1px solid rgba(135,135,135,0.18);
  color: #00BBC9; text-decoration: none;
  padding: 0.75rem 1.25rem; border-radius: 10px;
  font-weight: 600; font-size: 0.875rem;
  transition: background 0.2s, border-color 0.2s, box-shadow 0.2s;
  box-shadow: 0 1px 4px rgba(0,0,0,0.2);
}
.quick-link-card svg { width: 18px; height: 18px; }
.quick-link-card:hover { background: rgba(0,187,201,0.1); border-color: #00BBC9; box-shadow: 0 2px 12px rgba(0,187,201,0.2); }
</style>
