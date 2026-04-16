<template>
  <div class="auth-bg">
    <v-container class="fill-height" style="max-width: 480px">
      <v-row align="center" justify="center" class="fill-height">
        <v-col cols="12">
          <v-card class="auth-card" rounded="lg">

            <!-- Logo -->
            <div class="auth-logo">
              <div class="logo-icon">
                <svg viewBox="0 0 20 20" fill="none" width="20" height="20">
                  <rect x="3" y="3" width="6" height="6" rx="1.5" fill="white" opacity="0.9"/>
                  <rect x="11" y="3" width="6" height="6" rx="1.5" fill="white" opacity="0.5"/>
                  <rect x="3" y="11" width="6" height="6" rx="1.5" fill="white" opacity="0.5"/>
                  <rect x="11" y="11" width="6" height="6" rx="1.5" fill="white" opacity="0.7"/>
                </svg>
              </div>
              <span class="logo-text">Mini CRM</span>
            </div>

            <!-- Header -->
            <div class="auth-header">
              <h1>Bienvenido de nuevo</h1>
              <p>Ingresa tus credenciales para continuar</p>
            </div>

            <!-- Error -->
            <v-alert
              v-if="error"
              type="error"
              variant="tonal"
              density="compact"
              rounded="lg"
              closable
              class="mb-1"
              @click:close="error = null"
            >
              {{ error }}
            </v-alert>

            <!-- Form -->
            <v-form @submit.prevent="handleLogin" class="auth-form">
              <div class="form-group">
                <label>CORREO ELECTRÓNICO</label>
                <v-text-field
                  v-model="form.email"
                  type="email"
                  placeholder="usuario@ejemplo.com"
                  prepend-inner-icon="mdi-email-outline"
                  variant="outlined"
                  density="compact"
                  hide-details="auto"
                  :error-messages="v$.email.$errors.map(e => e.$message as string)"
                  class="crm-field"
                  @blur="v$.email.$touch()"
                />
              </div>

              <div class="form-group">
                <label>CONTRASEÑA</label>
                <v-text-field
                  v-model="form.password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="••••••••"
                  prepend-inner-icon="mdi-lock-outline"
                  :append-inner-icon="showPassword ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
                  variant="outlined"
                  density="compact"
                  hide-details="auto"
                  :error-messages="v$.password.$errors.map(e => e.$message as string)"
                  class="crm-field"
                  @blur="v$.password.$touch()"
                  @click:append-inner="showPassword = !showPassword"
                />
              </div>

              <v-btn
                type="submit"
                variant="flat"
                color="primary"
                size="large"
                block
                :loading="loading"
                class="btn-submit mt-2"
              >
                Iniciar sesión
              </v-btn>
            </v-form>

            <p class="auth-link">
              ¿No tienes cuenta?
              <RouterLink to="/register">Regístrate</RouterLink>
            </p>

          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useVuelidate } from '@vuelidate/core'
import { required, email, minLength, helpers } from '@vuelidate/validators'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const form = reactive({ email: '', password: '' })
const showPassword = ref(false)
const loading = ref(false)
const error = ref<string | null>(null)

const rules = {
  email: {
    required: helpers.withMessage('El correo es requerido', required),
    email: helpers.withMessage('Correo inválido', email),
  },
  password: {
    required: helpers.withMessage('La contraseña es requerida', required),
    minLength: helpers.withMessage('Mínimo 8 caracteres', minLength(8)),
  },
}

const v$ = useVuelidate(rules, form)

async function handleLogin() {
  const valid = await v$.value.$validate()
  if (!valid) return

  loading.value = true
  error.value = null
  try {
    await authStore.login(form.email, form.password)
    router.push({ name: 'Dashboard' })
  } catch (e) {
    const err = e as { response?: { data?: { message?: string } } }
    error.value = err.response?.data?.message || 'Credenciales incorrectas'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-bg {
  min-height: 100vh;
  background: #202022;
  display: flex;
  align-items: center;
  justify-content: center;
}

.auth-card {
  background: #272729 !important;
  border: 1px solid rgba(0, 187, 201, 0.18) !important;
  padding: 2.5rem 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  box-shadow: 0 4px 30px rgba(0, 0, 0, 0.5), 0 0 60px rgba(0, 116, 124, 0.08) !important;
}

.auth-logo {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-icon {
  width: 34px;
  height: 34px;
  background: #00747c;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(0, 187, 201, 0.4);
  flex-shrink: 0;
}

.logo-text {
  color: #cacaca;
  font-size: 1.1rem;
  font-weight: 700;
}

.auth-header h1 {
  color: #cacaca;
  font-size: 1.3rem;
  font-weight: 700;
}

.auth-header p {
  color: #878787;
  font-size: 0.875rem;
  margin-top: 4px;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.form-group label {
  font-size: 0.72rem;
  font-weight: 600;
  color: #878787;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

/* Vuetify field overrides */
.crm-field :deep(.v-field) {
  background: #202022 !important;
  border-radius: 8px;
}

.crm-field :deep(.v-field__outline__start),
.crm-field :deep(.v-field__outline__end),
.crm-field :deep(.v-field__outline__notch) {
  border-color: rgba(135, 135, 135, 0.25) !important;
}

.crm-field :deep(.v-field--focused .v-field__outline__start),
.crm-field :deep(.v-field--focused .v-field__outline__end),
.crm-field :deep(.v-field--focused .v-field__outline__notch) {
  border-color: #00bbc9 !important;
}

.crm-field :deep(.v-field--focused) {
  box-shadow: 0 0 0 3px rgba(0, 187, 201, 0.15);
}

.crm-field :deep(.v-field__prepend-inner .v-icon),
.crm-field :deep(.v-field__append-inner .v-icon) {
  color: #5a5a5c;
}

.crm-field :deep(.v-field--focused .v-field__prepend-inner .v-icon) {
  color: #00bbc9;
}

.crm-field :deep(input) {
  color: #cacaca !important;
}

.crm-field :deep(input::placeholder) {
  color: #5a5a5c !important;
  opacity: 1;
}

/* Remove floating label */
.crm-field :deep(.v-label) {
  display: none;
}

.btn-submit {
  font-weight: 700 !important;
  font-size: 0.95rem !important;
  border-radius: 8px !important;
  letter-spacing: 0 !important;
  color: #202022 !important;
}

.auth-link {
  text-align: center;
  color: #878787;
  font-size: 0.875rem;
  margin: 0;
}

.auth-link a {
  color: #00bbc9;
  text-decoration: none;
  font-weight: 600;
}

.auth-link a:hover {
  color: #00a8b5;
}
</style>
