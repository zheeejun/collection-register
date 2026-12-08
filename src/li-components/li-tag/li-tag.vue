<script setup lang="ts">
withDefaults(defineProps<{
  variant?: 'primary' | 'secondary' | 'success' | 'info' | 'warn' | 'danger' | 'contrast'
}>(), { variant: 'primary' })

const variantClasses = {
  primary: 'bg-indigo-100 text-indigo-700',
  secondary: 'bg-slate-100 text-slate-600',
  success: 'bg-green-100 text-green-700',
  info: 'bg-sky-100 text-sky-700',
  warn: 'bg-orange-100 text-orange-700',
  danger: 'bg-red-100 text-red-700',
  contrast: 'bg-slate-950 text-white',
}
</script>

<template>
  <span class="inline-flex items-center rounded-md px-2 py-1 text-xs font-bold" :class="variantClasses[variant]">
    <slot />
  </span>
</template>
