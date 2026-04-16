import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/api/axios'

export interface Order {
  id: number
  folio: string
  monto: string
  moneda: 'MXN' | 'USD'
  estatus: 'CREADA' | 'PAGADA' | 'CANCELADA'
  notasInternas: string | null
  createdAt: string
}

interface OrderPayload {
  monto: number | null
  moneda: string
  notasInternas?: string
}

type ApiError = { response?: { data?: { message?: string } } }

export const useOrdersStore = defineStore('orders', () => {
  const orders = ref<Order[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchOrders(customerId: string | string[]) {
    loading.value = true
    error.value = null
    try {
      const { data } = await api.get<Order[]>(`/customers/${customerId}/orders`)
      orders.value = data
    } catch (e) {
      error.value = (e as ApiError).response?.data?.message || 'Error al cargar órdenes'
    } finally {
      loading.value = false
    }
  }

  async function createOrder(customerId: string | string[], payload: OrderPayload) {
    const { data } = await api.post<Order>(`/customers/${customerId}/orders`, payload)
    orders.value.unshift(data)
    return data
  }

  async function updateOrderStatus(orderId: number, estatus: Order['estatus']) {
    const { data } = await api.patch<Order>(`/orders/${orderId}/status`, { estatus })
    const index = orders.value.findIndex((o) => o.id === orderId)
    if (index !== -1) orders.value[index] = data
    return data
  }

  return { orders, loading, error, fetchOrders, createOrder, updateOrderStatus }
})
