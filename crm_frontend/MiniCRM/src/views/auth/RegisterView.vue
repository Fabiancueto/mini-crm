<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="auth-logo">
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

      <div class="auth-header">
        <h1>Crea tu cuenta</h1>
        <p>Completa los campos para registrarte</p>
      </div>

      <AppAlert :message="error" type="error" />
      <AppAlert :message="success" type="success" />

      <form @submit.prevent="handleRegister">
        <div class="form-group">
          <label>NOMBRE COMPLETO</label>
          <div class="input-wrapper" :class="{ active: focused === 'nombre' }">
            <svg viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"/>
            </svg>
            <input
              v-model="form.nombre"
              type="text"
              placeholder="Tu nombre completo"
              @focus="focused = 'nombre'"
              @blur="focused = null"
            />
          </div>
          <span v-if="v$.nombre.$error" class="field-error">{{ v$.nombre.$errors[0].$message }}</span>
        </div>

        <div class="form-group">
          <label>CORREO ELECTRÓNICO</label>
          <div class="input-wrapper" :class="{ active: focused === 'email' }">
            <svg viewBox="0 0 20 20" fill="currentColor">
              <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/>
              <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/>
            </svg>
            <input
              v-model="form.email"
              type="email"
              placeholder="correo@ejemplo.com"
              @focus="focused = 'email'"
              @blur="focused = null"
            />
          </div>
          <span v-if="v$.email.$error" class="field-error">{{ v$.email.$errors[0].$message }}</span>
        </div>

        <div class="form-group">
          <label>CONTRASEÑA</label>
          <div class="input-wrapper" :class="{ active: focused === 'password' }">
            <svg viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd"/>
            </svg>
            <input
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Mínimo 8 caracteres"
              @focus="focused = 'password'"
              @blur="focused = null"
            />
            <button type="button" class="toggle-password" @click="showPassword = !showPassword">
              <svg v-if="!showPassword" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/>
                <path fill-rule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clip-rule="evenodd"/>
              </svg>
              <svg v-else viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clip-rule="evenodd"/>
                <path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.064 7 9.542 7 .847 0 1.669-.105 2.454-.303z"/>
              </svg>
            </button>
          </div>
          <div class="strength-bar-wrap">
            <div
              v-for="i in 4" :key="i"
              class="strength-bar"
              :class="{ [`level-${strengthLevel}`]: i <= strengthLevel }"
            ></div>
          </div>
          <span class="strength-label" :class="`strength-text-${strengthLevel}`">
            {{ strengthLabel }}
          </span>
          <span v-if="v$.password.$error" class="field-error">{{ v$.password.$errors[0].$message }}</span>
        </div>

        <button type="submit" class="btn-submit" :disabled="loading">
          <span v-if="loading" class="spinner"></span>
          <span v-else>Crear cuenta</span>
        </button>
      </form>

      <p class="auth-link">
        ¿Ya tienes cuenta?
        <RouterLink to="/login">Inicia sesión</RouterLink>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useVuelidate } from '@vuelidate/core'
import { required, email, minLength, helpers } from '@vuelidate/validators'
import { useAuthStore } from '@/stores/auth'
import AppAlert from '@/components/common/AppAlert.vue'

const router = useRouter()
const authStore = useAuthStore()

const form = reactive({ nombre: '', email: '', password: '' })
const focused = ref(null)
const showPassword = ref(false)
const loading = ref(false)
const error = ref(null)
const success = ref(null)

const rules = {
  nombre: { required: helpers.withMessage('El nombre es requerido', required) },
  email: {
    required: helpers.withMessage('El correo es requerido', required),
    email: helpers.withMessage('Correo inválido', email)
  },
  password: {
    required: helpers.withMessage('La contraseña es requerida', required),
    minLength: helpers.withMessage('Mínimo 8 caracteres', minLength(8))
  }
}

const v$ = useVuelidate(rules, form)

const strengthLevel = computed(() => {
  const p = form.password
  if (!p) return 0
  let score = 0
  if (p.length >= 8) score++
  if (/[A-Z]/.test(p)) score++
  if (/[0-9]/.test(p)) score++
  if (/[^A-Za-z0-9]/.test(p)) score++
  return score
})

const strengthLabel = computed(() => {
  return ['', 'Muy débil', 'Débil', 'Buena', 'Fuerte'][strengthLevel.value] || ''
})

async function handleRegister() {
  const valid = await v$.value.$validate()
  if (!valid) return

  loading.value = true
  error.value = null
  try {
    await authStore.register(form.nombre, form.email, form.password)
    success.value = 'Cuenta creada. Redirigiendo...'
    setTimeout(() => router.push({ name: 'Login' }), 1500)
  } catch (e) {
    error.value = e.response?.data?.message || 'Error al registrar usuario'
  } finally {
    loading.value = false
  }
}
</script>
