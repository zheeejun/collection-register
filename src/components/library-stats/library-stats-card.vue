<script setup lang="ts">
defineProps<{
  label: string
  value: number
  unit: string
  href?: string
  warning?: boolean
  note?: string
}>()
</script>

<template>
  <component
    :is="href ? 'a' : 'div'"
    :href="href"
    class="flex flex-col rounded-xl border p-5 text-gray-800 [@media(max-width:1100px)]:p-4 [@media(max-width:520px)]:p-4 page-section-shadow "
    :class="[
      warning ? 'border-red-200 bg-red-50' : 'border-gray-200 bg-white',
      warning && 'transition-shadow hover:shadow-md hover:border-red-300 motion-reduce:transition-none',
      href && 'transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 motion-reduce:transition-none',
      href && !warning && 'hover:border-indigo-300',
    ]"
  >
    <span class="text-xs text-gray-500">{{ label }}</span>
    <strong
      class="mt-2 mb-3 flex items-baseline gap-2 text-3xl/tight font-semibold tabular-nums [@media(max-width:520px)]:mt-1 [@media(max-width:520px)]:mb-2 [@media(max-width:520px)]:text-2xl/tight"
      :class="{ 'text-red-800': warning }"
    >
      {{ value }}
      <small class="text-xs font-normal text-gray-500">{{ unit }}</small>
    </strong>
    <span v-if="note" class="text-xs text-gray-500">
      {{ note }}
    </span>
  </component>
</template>
