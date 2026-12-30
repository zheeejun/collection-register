<script setup lang="ts">
defineProps<{
  message: string
  variant?: 'error' | 'notice'
}>()
</script>

<template>
  <p
    v-if="message"
    class="text-xs rounded-t-lg p-2 text-gray-800"
    :class="variant === 'notice' ? 'bg-indigo-200/40' : 'bg-red-200'"
    :role="variant === 'notice' ? 'status' : 'alert'"
  >
    {{ message }}
  </p>
</template>
