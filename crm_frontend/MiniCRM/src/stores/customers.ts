import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/api/axios'

export interface Customer {
  id: number
  nombre: string
  email: string
  telefono: string | null
  direccion: string | null
  documentoFiscal: string | null
  createdAt: string
}

interface CustomerPayload {
  nombre: string
  email: string
  telefono: string
  direccion: string
  documentoFiscal: string
}

interface CustomersResponse {
  data: Customer[]
  total: number
  lastPage: number
}

type ApiError = { response?: { data?: { message?: string } } }

export const useCustomersStore = defineStore('customers', () => {
  const customers = ref<Customer[]>([])
  const currentCustomer = ref<Customer | null>(null)
  const total = ref(0)
  const lastPage = ref(1)
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchCustomers(page = 1, q = '') {
    loading.value = true
    error.value = null
    try {
      const { data } = await api.get<CustomersResponse>('/customers', { params: { page, q } })
      customers.value = data.data
      total.value = data.total
      lastPage.value = data.lastPage
    } catch (e) {
      error.value = (e as ApiError).response?.data?.message || 'Error al cargar clientes'
    } finally {
      loading.value = false
    }
  }

  async function fetchCustomer(id: string | string[]) {
    loading.value = true
    error.value = null
    try {
      const { data } = await api.get<Customer>(`/customers/${id}`)
      currentCustomer.value = data
    } catch (e) {
      error.value = (e as ApiError).response?.data?.message || 'Error al cargar cliente'
    } finally {
      loading.value = false
    }
  }

  async function createCustomer(payload: CustomerPayload) {
    const { data } = await api.post<Customer>('/customers', payload)
    return data
  }

  async function updateCustomer(id: string | string[], payload: Partial<CustomerPayload>) {
    const { data } = await api.patch<Customer>(`/customers/${id}`, payload)
    return data
  }

  async function deleteCustomer(id: number) {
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
    deleteCustomer,
  }
})
