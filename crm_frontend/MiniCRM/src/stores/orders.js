import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/api/axios'

export const useOrdersStore = defineStore('orders', () => {
  const orders = ref([])
  const loading = ref(false)
  const error = ref(null)

  async function fetchOrders(customerId) {
    loading.value = true
    error.value = null
    try {
      const { data } = await api.get(`/customers/${customerId}/orders`)
      orders.value = data
    } catch (e) {
      error.value = e.response?.data?.message || 'Error al cargar órdenes'
    } finally {
      loading.value = false
    }
  }

  async function createOrder(customerId, payload) {
    const { data } = await api.post(`/customers/${customerId}/orders`, payload)
    orders.value.unshift(data)
    return data
  }

  async function updateOrderStatus(orderId, estatus) {
    const { data } = await api.patch(`/orders/${orderId}/status`, { estatus })
    const index = orders.value.findIndex((o) => o.id === orderId)
    if (index !== -1) orders.value[index] = data
    return data
  }

  return { orders, loading, error, fetchOrders, createOrder, updateOrderStatus }
})
