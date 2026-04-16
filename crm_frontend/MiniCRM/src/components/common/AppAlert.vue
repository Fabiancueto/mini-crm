<template>
  <div v-if="message" :class="['alert', `alert-${type}`]" role="alert">
    {{ message }}
  </div>
</template>

<script setup lang="ts">
defineProps({
  message: {
    type: String,
    default: null
  },
  type: {
    type: String,
    default: 'error' // error | success | warning
  }
})
</script>
