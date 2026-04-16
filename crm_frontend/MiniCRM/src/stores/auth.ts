import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/api/axios'

interface User {
  id: number
  nombre: string
  email: string
  role: 'ADMIN' | 'USER'
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('token') || null)
  const user = ref<User | null>(JSON.parse(localStorage.getItem('user') || 'null'))

  const isAuthenticated = computed(() => !!token.value)
  const isAdmin = computed(() => user.value?.role === 'ADMIN')

  async function login(email: string, password: string) {
    const { data } = await api.post<{ access_token: string }>('/auth/login', { email, password })
    token.value = data.access_token
    localStorage.setItem('token', data.access_token)
    const { data: userData } = await api.get<User>('/auth/me')
    user.value = userData
    localStorage.setItem('user', JSON.stringify(userData))
  }

  async function register(nombre: string, email: string, password: string) {
    await api.post('/auth/register', { nombre, email, password })
  }

  async function fetchMe() {
    const { data } = await api.get<User>('/auth/me')
    user.value = data
    localStorage.setItem('user', JSON.stringify(data))
  }

  function logout() {
    token.value = null
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return { token, user, isAuthenticated, isAdmin, login, register, fetchMe, logout }
})
