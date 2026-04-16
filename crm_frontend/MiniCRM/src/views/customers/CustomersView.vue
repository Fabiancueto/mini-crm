<template>
  <div class="customers-page">
    <!-- Header -->
    <div class="page-header">
      <div>
        <h1 class="page-title">Clientes</h1>
        <p class="page-subtitle">Gestión de clientes registrados en el sistema</p>
      </div>
      <RouterLink to="/customers/new" class="btn btn-primary">
        <svg viewBox="0 0 20 20" fill="currentColor" style="width:16px;height:16px">
          <path fill-rule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clip-rule="evenodd"/>
        </svg>
        Nuevo cliente
      </RouterLink>
    </div>

    <!-- Search -->
    <div class="search-wrapper">
      <div class="search-input-wrap">
        <svg viewBox="0 0 20 20" fill="currentColor" class="search-icon">
          <path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd"/>
        </svg>
        <input
          v-model="search"
          type="text"
          placeholder="Buscar por nombre o correo..."
          @input="onSearch"
        />
      </div>
    </div>

    <AppAlert :message="error" type="error" />

    <!-- Table Card -->
    <div class="table-card">
      <!-- Skeleton loading -->
      <table v-if="loading" class="data-table">
        <thead>
          <tr>
            <th>Nombre</th><th>Correo</th><th>Teléfono</th>
            <th>RFC / Doc. Fiscal</th><th>Registro</th><th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="n in 5" :key="n">
            <td><div class="skeleton" style="height:16px;width:140px"></div></td>
            <td><div class="skeleton" style="height:16px;width:180px"></div></td>
            <td><div class="skeleton" style="height:16px;width:110px"></div></td>
            <td><div class="skeleton" style="height:16px;width:100px"></div></td>
            <td><div class="skeleton" style="height:16px;width:90px"></div></td>
            <td><div class="skeleton" style="height:28px;width:120px;border-radius:6px"></div></td>
          </tr>
        </tbody>
      </table>

      <!-- Empty State -->
      <div v-else-if="customers.length === 0" class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"/>
        </svg>
        <p>No se encontraron clientes{{ search ? ` para "${search}"` : '' }}</p>
      </div>

      <!-- Table -->
      <table v-else class="data-table">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Correo</th>
            <th>Teléfono</th>
            <th>RFC / Doc. Fiscal</th>
            <th>Registro</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in customers" :key="c.id">
            <td class="td-name">{{ c.nombre }}</td>
            <td class="td-email">{{ c.email }}</td>
            <td>{{ c.telefono || '—' }}</td>
            <td class="td-rfc">
              <span v-if="isAdmin" class="rfc-value">{{ c.documentoFiscal }}</span>
              <span v-else class="rfc-masked">••••••••</span>
            </td>
            <td class="td-date">{{ formatDate(c.createdAt) }}</td>
            <td>
              <div class="actions-cell">
                <RouterLink :to="`/customers/${c.id}/orders`" class="btn btn-secondary btn-sm" title="Ver órdenes">
                  <svg viewBox="0 0 20 20" fill="currentColor" style="width:13px;height:13px">
                    <path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clip-rule="evenodd"/>
                  </svg>
                  Órdenes
                </RouterLink>
                <RouterLink :to="`/customers/${c.id}/edit`" class="btn btn-sm" style="background:rgba(0,187,201,0.1);color:#00BBC9;border:1px solid rgba(0,187,201,0.25)" title="Editar">
                  <svg viewBox="0 0 20 20" fill="currentColor" style="width:13px;height:13px">
                    <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/>
                  </svg>
                  Editar
                </RouterLink>
                <button
                  v-if="isAdmin"
                  class="btn btn-danger btn-sm"
                  title="Eliminar"
                  @click="remove(c.id)"
                >
                  <svg viewBox="0 0 20 20" fill="currentColor" style="width:13px;height:13px">
                    <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd"/>
                  </svg>
                  Eliminar
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div v-if="lastPage > 1" class="pagination">
      <span class="pagination-info">Página {{ page }} de {{ lastPage }}</span>
      <button class="btn btn-secondary btn-sm" :disabled="page === 1" @click="changePage(page - 1)">
        ← Anterior
      </button>
      <button class="btn btn-secondary btn-sm" :disabled="page >= lastPage" @click="changePage(page + 1)">
        Siguiente →
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useCustomersStore } from '@/stores/customers'
import { useAuthStore } from '@/stores/auth'
import { storeToRefs } from 'pinia'
import AppAlert from '@/components/common/AppAlert.vue'

const store = useCustomersStore()
const { customers, lastPage, loading, error } = storeToRefs(store)

const authStore = useAuthStore()
const { isAdmin } = storeToRefs(authStore)

const search = ref('')
const page = ref(1)

let searchTimer = null
function onSearch() {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    page.value = 1
    store.fetchCustomers(1, search.value)
  }, 400)
}

function changePage(p) {
  page.value = p
  store.fetchCustomers(p, search.value)
}

async function remove(id) {
  if (!confirm('¿Estás seguro de que deseas eliminar este cliente? Esta acción no se puede deshacer.')) return
  try {
    await store.deleteCustomer(id)
  } catch (e) {
    alert(e.response?.data?.message || 'Error al eliminar cliente')
  }
}

function formatDate(dateStr) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
}

onMounted(() => store.fetchCustomers())
</script>

<style scoped>
.customers-page { max-width: 1100px; }
.page-header {
  display: flex; justify-content: space-between; align-items: flex-start;
  margin-bottom: 1.5rem; gap: 1rem;
}

.search-wrapper { margin-bottom: 1.25rem; }
.search-input-wrap {
  display: flex; align-items: center; gap: 8px;
  background: #202022; border: 1px solid rgba(135,135,135,0.25);
  border-radius: 8px; padding: 0.55rem 0.9rem;
  max-width: 380px; transition: border-color 0.2s, box-shadow 0.2s;
}
.search-input-wrap:focus-within { border-color: #00BBC9; box-shadow: 0 0 0 3px rgba(0,187,201,0.15); }
.search-icon { width: 16px; height: 16px; color: #5a5a5c; flex-shrink: 0; }
.search-input-wrap input {
  flex: 1; background: transparent; border: none; outline: none;
  color: #CACACA; font-size: 0.875rem; font-family: inherit;
}
.search-input-wrap input::placeholder { color: #5a5a5c; }

.table-card {
  background: #272729; border: 1px solid rgba(135,135,135,0.15);
  border-radius: 12px; overflow: hidden;
  box-shadow: 0 1px 6px rgba(0,0,0,0.25);
}

.td-name { color: #CACACA; font-weight: 600; }
.td-email { color: #878787; }
.td-date { color: #878787; font-size: 0.8rem; }
.rfc-value { color: #CACACA; font-family: 'Courier New', monospace; font-size: 0.85rem; }
.rfc-masked { color: #5a5a5c; letter-spacing: 3px; }

.actions-cell { display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap; }
</style>
