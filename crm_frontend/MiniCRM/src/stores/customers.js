import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/api/axios'

export const useCustomersStore = defineStore('customers', () => {
  const customers = ref([])
  const currentCustomer = ref(null)
  const total = ref(0)
  const lastPage = ref(1)
  const loading = ref(false)
  const error = ref(null)

  async function fetchCustomers(page = 1, q = '') {
    loading.value = true
    error.value = null
    try {
      const { data } = await api.get('/customers', { params: { page, q } })
      customers.value = data.data
      total.value = data.total
      lastPage.value = data.lastPage
    } catch (e) {
      error.value = e.response?.data?.message || 'Error al cargar clientes'
    } finally {
      loading.value = false
    }
  }

  async function fetchCustomer(id) {
    loading.value = true
    error.value = null
    try {
      const { data } = await api.get(`/customers/${id}`)
      currentCustomer.value = data
    } catch (e) {
      error.value = e.response?.data?.message || 'Error al cargar cliente'
    } finally {
      loading.value = false
    }
  }

  async function createCustomer(payload) {
    const { data } = await api.post('/customers', payload)
    return data
  }

  async function updateCustomer(id, payload) {
    const { data } = await api.patch(`/customers/${id}`, payload)
    return data
  }

  async function deleteCustomer(id) {
    await api.delete(`/customers/${id}`)
    customers.value = customers.value.filter((c) => c.id !== id)
    total.value = Math.max(0, total.value - 1)
  }

  return {
    customers,
    currentCustomer,
    total,
    lastPage,
    loading,
    error,
    fetchCustomers,
    fetchCustomer,
    createCustomer,
    updateCustomer,
    deleteCustomer
  }
})
