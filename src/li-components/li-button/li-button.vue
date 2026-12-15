<script setup lang="ts">
import type { LiButtonProps } from "./li-button.interface";

defineProps<LiButtonProps>();

const sizeClasses = {
  sm: "p-1.5 text-xs",
  md: "p-2 text-sm",
  lg: "p-3 text-base",
};

const colors = {
  primary: { filled: 'bg-indigo-600 text-white hover:bg-indigo-700', text: 'text-indigo-600 hover:bg-indigo-50', outlined: 'border-indigo-300 text-indigo-600 hover:bg-indigo-50' },
  secondary: { filled: 'bg-gray-100 text-gray-700 hover:bg-gray-200', text: 'text-gray-600 hover:bg-gray-100', outlined: 'border-gray-300 text-gray-600 hover:bg-gray-50' },
  success: { filled: 'bg-green-500 text-white hover:bg-green-600', text: 'text-green-600 hover:bg-green-50', outlined: 'border-green-300 text-green-600 hover:bg-green-50' },
  info: { filled: 'bg-sky-500 text-white hover:bg-sky-600', text: 'text-sky-600 hover:bg-sky-50', outlined: 'border-sky-300 text-sky-600 hover:bg-sky-50' },
  warn: { filled: 'bg-orange-500 text-white hover:bg-orange-600', text: 'text-orange-600 hover:bg-orange-50', outlined: 'border-orange-300 text-orange-600 hover:bg-orange-50' },
  help: { filled: 'bg-purple-500 text-white hover:bg-purple-600', text: 'text-purple-600 hover:bg-purple-50', outlined: 'border-purple-300 text-purple-600 hover:bg-purple-50' },
  danger: { filled: 'bg-red-500 text-white hover:bg-red-600', text: 'text-red-600 hover:bg-red-50', outlined: 'border-red-300 text-red-600 hover:bg-red-50' },
  contrast: { filled: 'bg-gray-950 text-white hover:bg-gray-800', text: 'text-gray-950 hover:bg-gray-100', outlined: 'border-gray-800 text-gray-950 hover:bg-gray-100' },
} as const;
</script>

<template>
  <button
    type="button"
    :class="[
      (size || variant !== 'plain') && sizeClasses[size ?? 'md'],
      {
        'inline-flex cursor-pointer items-center justify-center gap-1.5 border font-medium disabled:cursor-not-allowed disabled:opacity-50':
          variant !== 'plain',
        'rounded-md': variant !== 'plain' && !rounded,
        'rounded-full': variant !== 'plain' && rounded,
        'aspect-square': variant !== 'plain' && iconOnly,
        'shadow-md': variant !== 'plain' && raised,
        'border-transparent': variant !== 'plain' && appearance !== 'outlined',
        'bg-gray-200 text-gray-900 hover:border-gray-500 hover:bg-white':
          !variant && !appearance,
        'bg-transparent text-gray-500 hover:bg-gray-50 hover:text-red-600':
          variant === 'quiet' && !armed,
        'bg-red-600 text-white': variant === 'quiet' && armed,
      },
      variant !== 'plain' && variant !== 'quiet' && (variant || appearance)
        ? colors[variant ?? 'primary'][appearance === 'outlined' ? 'outlined' : appearance === 'text' || appearance === 'link' ? 'text' : 'filled']
        : '',
      appearance === 'link' && variant !== 'plain' && variant !== 'quiet' ? 'hover:underline' : '',
    ]"
  >
    <template v-if="$slots.default">
      <slot></slot>
    </template>
  </button>
</template>
