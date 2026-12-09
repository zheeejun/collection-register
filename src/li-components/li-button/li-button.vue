<script setup lang="ts">
import type { LiButtonProps } from "./li-button.interface";

defineProps<LiButtonProps>();

const sizeClasses = {
  sm: "p-1.5 text-xs",
  md: "p-2 text-sm",
  lg: "p-3 text-base",
};
</script>

<template>
  <button
    type="button"
    :class="[
      (size || variant !== 'plain') && sizeClasses[size ?? 'md'],
      {
        'inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-transparent font-medium disabled:cursor-not-allowed disabled:opacity-50':
          variant !== 'plain',
        'bg-gray-200 text-gray-900 hover:border-gray-500 hover:bg-white':
          !variant,
        'bg-indigo-600 text-indigo-50 hover:brightness-110':
          variant === 'primary',
        'bg-transparent text-gray-500 hover:bg-gray-50 hover:text-red-600':
          variant === 'quiet' && !armed,
        'bg-red-600 text-white': variant === 'quiet' && armed,
      },
    ]"
  >
    <template v-if="$slots.default">
      <slot></slot>
    </template>
  </button>
</template>
