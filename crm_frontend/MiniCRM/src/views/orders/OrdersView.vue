<template>
  <div class="orders-page">
    <!-- Header -->
    <RouterLink to="/customers" class="back-link">← Volver a clientes</RouterLink>

    <div class="page-header">
      <div>
        <h1 class="page-title">Órdenes</h1>
        <p class="page-subtitle" v-if="customerName">
          Cliente: <strong>{{ customerName }}</strong>
        </p>
      </div>
      <button class="btn btn-primary" @click="showModal = true">
        <svg viewBox="0 0 20 20" fill="currentColor" style="width:16px;height:16px">
          <path fill-rule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clip-rule="evenodd"/>
        </svg>
        Nueva orden
      </button>
    </div>

    <AppAlert :message="error" type="error" />

    <!-- Table Card -->
    <div class="table-card">
      <AppLoader v-if="loading" />

      <div v-else-if="orders.length === 0" class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V19.5a2.25 2.25 0 002.25 2.25h.75"/>
        </svg>
        <p>No hay órdenes para este cliente</p>
      </div>

      <table v-else class="data-table">
        <thead>
          <tr>
            <th>Folio</th>
            <th>Monto</th>
            <th>Moneda</th>
            <th>Estatus</th>
            <th v-if="isAdmin">Notas internas</th>
            <th>Fecha</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="o in orders" :key="o.id">
            <td class="td-folio">{{ o.folio }}</td>
            <td class="td-amount">${{ Number(o.monto).toFixed(2) }}</td>
            <td>
              <span class="currency-badge">{{ o.moneda }}</span>
            </td>
            <td>
              <span :class="['badge', `badge-${o.estatus.toLowerCase()}`]">
                {{ o.estatus }}
              </span>
            </td>
            <td v-if="isAdmin" class="td-notes">
              {{ o.notasInternas || '—' }}
            </td>
            <td class="td-date">{{ formatDate(o.createdAt) }}</td>
            <td>
              <div class="actions-cell">
                <!-- CREADA → puede pasar a PAGADA -->
                <button
                  v-if="o.estatus === 'CREADA'"
                  class="btn btn-xs"
                  style="background:rgba(0,200,100,0.1);color:#00c878;border:1px solid rgba(0,200,100,0.22)"
                  :disabled="updatingId === o.id"
                  @click="changeStatus(o.id, 'PAGADA')"
                >
                  Marcar pagada
                </button>
                <!-- CREADA → puede pasar a CANCELADA (solo admin) -->
                <button
                  v-if="o.estatus === 'CREADA' && isAdmin"
                  class="btn btn-xs btn-danger"
                  :disabled="updatingId === o.id"
                  @click="changeStatus(o.id, 'CANCELADA')"
                >
                  Cancelar
                </button>
                <span v-if="o.estatus === 'PAGADA'" class="status-final">—</span>
                <span v-if="o.estatus === 'CANCELADA'" class="status-final">—</span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal Nueva Orden -->
    <Teleport to="body">
      <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
        <div class="modal">
          <div class="modal-header">
            <span class="modal-title">Nueva orden</span>
            <button class="modal-close" @click="closeModal">
              <svg viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/>
              </svg>
            </button>
          </div>

          <AppAlert :message="formError" type="error" />

          <form @submit.prevent="handleCreate">
            <!-- Monto -->
            <div class="form-group">
              <label>Monto</label>
              <input
                v-model.number="newOrder.monto"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
              />
              <span v-if="fv$.monto.$error" class="field-error">{{ fv$.monto.$errors[0].$message }}</span>
            </div>

            <!-- Moneda -->
            <div class="form-group">
              <label>Moneda</label>
              <select v-model="newOrder.moneda">
                <option value="MXN">MXN — Peso mexicano</option>
                <option value="USD">USD — Dólar estadounidense</option>
              </select>
              <span v-if="fv$.moneda.$error" class="field-error">{{ fv$.moneda.$errors[0].$message }}</span>
            </div>

            <!-- Notas internas (solo admin) -->
            <div v-if="isAdmin" class="form-group">
              <label>Notas internas</label>
              <textarea
                v-model="newOrder.notasInternas"
                rows="3"
                placeholder="Notas internas (solo visibles para administradores)..."
              ></textarea>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn btn-secondary" @click="closeModal">Cancelar</button>
              <button type="submit" class="btn btn-primary" :disabled="creating">
                <span v-if="creating" class="btn-spinner"></span>
                <span v-else>Crear orden</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useVuelidate } from '@vuelidate/core'
import { required, helpers, minValue } from '@vuelidate/validators'
import { useOrdersStore } from '@/stores/orders'
import { useAuthStore } from '@/stores/auth'
import { useCustomersStore } from '@/stores/customers'
import { storeToRefs } from 'pinia'
import AppLoader from '@/components/common/AppLoader.vue'
import AppAlert from '@/components/common/AppAlert.vue'
import api from '@/api/axios'

const route = useRoute()
const ordersStore = useOrdersStore()
const { orders, loading, error } = storeToRefs(ordersStore)

const authStore = useAuthStore()
const { isAdmin } = storeToRefs(authStore)

const customerId = route.params.id
const customerName = ref('')
const showModal = ref(false)
const creating = ref(false)
const formError = ref(null)
const updatingId = ref(null)

const newOrder = reactive({ monto: null, moneda: 'MXN', notasInternas: '' })

const formRules = {
  monto: {
    required: helpers.withMessage('El monto es requerido', required),
    minValue: helpers.withMessage('El monto debe ser mayor a 0', minValue(0.01))
  },
  moneda: { required: helpers.withMessage('La moneda es requerida', required) }
}
const fv$ = useVuelidate(formRules, newOrder)

function closeModal() {
  showModal.value = false
  formError.value = null
  newOrder.monto = null
  newOrder.moneda = 'MXN'
  newOrder.notasInternas = ''
  fv$.value.$reset()
}

async function handleCreate() {
  const valid = await fv$.value.$validate()
  if (!valid) return

  creating.value = true
  formError.value = null
  try {
    const payload = { monto: newOrder.monto, moneda: newOrder.moneda }
    if (isAdmin.value && newOrder.notasInternas) {
      payload.notasInternas = newOrder.notasInternas
    }
    await ordersStore.createOrder(customerId, payload)
    closeModal()
  } catch (e) {
    formError.value = e.response?.data?.message || 'Error al crear la orden'
  } finally {
    creating.value = false
  }
}

async function changeStatus(orderId, estatus) {
  updatingId.value = orderId
  try {
    await ordersStore.updateOrderStatus(orderId, estatus)
  } catch (e) {
    alert(e.response?.data?.message || 'Error al actualizar el estatus')
  } finally {
    updatingId.value = null
  }
}

function formatDate(dateStr) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('es-MX', {
    day: '2-digit', month: 'short', year: 'numeric'
  })
}

onMounted(async () => {
  ordersStore.fetchOrders(customerId)
  try {
    const { data } = await api.get(`/customers/${customerId}`)
    customerName.value = data.nombre
  } catch {
    // No critical
  }
})
</script>

<style scoped>
.orders-page { max-width: 1000px; }

.back-link {
  display: inline-flex; align-items: center; gap: 4px;
  color: #00BBC9; text-decoration: none; font-size: 0.875rem;
  margin-bottom: 1.25rem; font-weight: 500;
}
.back-link:hover { color: #00a8b5; }

.page-header {
  display: flex; justify-content: space-between; align-items: flex-start;
  margin-bottom: 1.5rem; gap: 1rem;
}
.page-header strong { color: #00BBC9; }

.table-card {
  background: #272729; border: 1px solid rgba(135,135,135,0.15);
  border-radius: 12px; overflow: hidden;
  box-shadow: 0 1px 6px rgba(0,0,0,0.25);
}

.td-folio { color: #878787; font-family: 'Courier New', monospace; font-size: 0.82rem; }
.td-amount { color: #CACACA; font-weight: 700; }
.td-notes { color: #878787; font-size: 0.82rem; max-width: 200px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.td-date { color: #878787; font-size: 0.8rem; }

.currency-badge {
  background: rgba(135,135,135,0.12);
  color: #878787; padding: 0.15rem 0.5rem;
  border-radius: 4px; font-size: 0.75rem; font-weight: 700;
}

.actions-cell { display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap; }
.status-final { color: #5a5a5c; font-size: 0.8rem; }

.modal-actions {
  display: flex; justify-content: flex-end; gap: 0.75rem;
  margin-top: 1.5rem; padding-top: 1.25rem;
  border-top: 1px solid rgba(135,135,135,0.18);
}

.btn-spinner {
  width: 16px; height: 16px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: white; border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
