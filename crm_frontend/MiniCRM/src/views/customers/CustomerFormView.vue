<template>
  <div class="form-page">
    <!-- Back link -->
    <RouterLink to="/customers" class="back-link">
      ← Volver a clientes
    </RouterLink>

    <div class="form-header">
      <h1 class="page-title">{{ isEdit ? 'Editar cliente' : 'Nuevo cliente' }}</h1>
      <p class="page-subtitle">
        {{ isEdit ? 'Modifica los datos del cliente' : 'Completa los campos para registrar un cliente' }}
      </p>
    </div>

    <AppAlert :message="error" type="error" />
    <AppAlert :message="success" type="success" />

    <div class="form-card">
      <form @submit.prevent="handleSubmit">
        <!-- Nombre -->
        <div class="form-group">
          <label>Nombre completo</label>
          <input v-model="form.nombre" type="text" placeholder="Nombre completo del cliente" />
          <span v-if="v$.nombre.$error" class="field-error">{{ v$.nombre.$errors[0].$message }}</span>
        </div>

        <!-- Email -->
        <div class="form-group">
          <label>Correo electrónico</label>
          <input v-model="form.email" type="email" placeholder="correo@ejemplo.com" />
          <span v-if="v$.email.$error" class="field-error">{{ v$.email.$errors[0].$message }}</span>
        </div>

        <!-- Teléfono -->
        <div class="form-group">
          <label>Teléfono</label>
          <input v-model="form.telefono" type="text" placeholder="+52 55 1234 5678" />
          <span v-if="v$.telefono.$error" class="field-error">{{ v$.telefono.$errors[0].$message }}</span>
        </div>

        <!-- Dirección — se cifra en backend -->
        <div class="form-group">
          <label>Dirección</label>
          <input v-model="form.direccion" type="text" placeholder="Calle, número, colonia, ciudad" />
          <span class="field-hint">Este campo se almacena cifrado con AES-256-GCM</span>
          <span v-if="v$.direccion.$error" class="field-error">{{ v$.direccion.$errors[0].$message }}</span>
        </div>

        <!-- RFC / Documento Fiscal — se cifra en backend -->
        <div class="form-group">
          <label>RFC / Documento Fiscal</label>
          <input v-model="form.documentoFiscal" type="text" placeholder="RFC del cliente" />
          <span class="field-hint">Este campo se almacena cifrado con AES-256-GCM</span>
          <span v-if="v$.documentoFiscal.$error" class="field-error">{{ v$.documentoFiscal.$errors[0].$message }}</span>
        </div>

        <!-- Actions -->
        <div class="form-actions">
          <RouterLink to="/customers" class="btn btn-secondary">Cancelar</RouterLink>
          <button type="submit" class="btn btn-primary" :disabled="loading">
            <span v-if="loading" class="btn-spinner"></span>
            <span v-else>{{ isEdit ? 'Actualizar cliente' : 'Crear cliente' }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useVuelidate } from '@vuelidate/core'
import { required, email, helpers } from '@vuelidate/validators'
import { useCustomersStore } from '@/stores/customers'
import AppAlert from '@/components/common/AppAlert.vue'

const route = useRoute()
const router = useRouter()
const store = useCustomersStore()

const isEdit = computed(() => !!route.params.id)
const loading = ref(false)
const error = ref(null)
const success = ref(null)

const form = reactive({
  nombre: '',
  email: '',
  telefono: '',
  direccion: '',
  documentoFiscal: ''
})

const rules = {
  nombre: { required: helpers.withMessage('El nombre es requerido', required) },
  email: {
    required: helpers.withMessage('El correo es requerido', required),
    email: helpers.withMessage('Ingresa un correo válido', email)
  },
  telefono: { required: helpers.withMessage('El teléfono es requerido', required) },
  direccion: { required: helpers.withMessage('La dirección es requerida', required) },
  documentoFiscal: { required: helpers.withMessage('El RFC / Documento Fiscal es requerido', required) }
}

const v$ = useVuelidate(rules, form)

onMounted(async () => {
  if (isEdit.value) {
    await store.fetchCustomer(route.params.id)
    const c = store.currentCustomer
    if (c) {
      form.nombre = c.nombre
      form.email = c.email
      form.telefono = c.telefono || ''
      form.direccion = c.direccion || ''
      form.documentoFiscal = c.documentoFiscal || ''
    }
  }
})

async function handleSubmit() {
  const valid = await v$.value.$validate()
  if (!valid) return

  loading.value = true
  error.value = null
  success.value = null
  try {
    if (isEdit.value) {
      await store.updateCustomer(route.params.id, form)
      success.value = 'Cliente actualizado correctamente'
    } else {
      await store.createCustomer(form)
      success.value = 'Cliente creado correctamente'
    }
    setTimeout(() => router.push({ name: 'Customers' }), 1200)
  } catch (e) {
    error.value = e.response?.data?.message || 'Error al guardar el cliente'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.form-page { max-width: 600px; }

.back-link {
  display: inline-flex; align-items: center; gap: 4px;
  color: #00BBC9; text-decoration: none; font-size: 0.875rem;
  margin-bottom: 1.25rem; font-weight: 500;
}
.back-link:hover { color: #00a8b5; }

.form-header { margin-bottom: 1.5rem; }

.form-card {
  background: #272729; border: 1px solid rgba(135,135,135,0.18);
  border-radius: 14px; padding: 2rem;
  box-shadow: 0 1px 8px rgba(0,0,0,0.3);
}

.field-hint { font-size: 0.73rem; color: #5a5a5c; margin-top: 2px; }

.form-actions {
  display: flex; justify-content: flex-end; gap: 0.75rem;
  margin-top: 1.75rem; padding-top: 1.5rem;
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
