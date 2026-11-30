<script setup lang="ts">
import type { LiButtonProps } from './li-button.interface'

defineProps<LiButtonProps>()

const textSizeClasses = {
  xs: '[font-size:var(--text-xs)]!',
  sm: '[font-size:var(--text-sm)]!',
  base: '[font-size:var(--text-base)]!',
  lg: '[font-size:var(--text-lg)]!',
}
</script>

<template>
  <button
    type="button"
    :class="[
      textSize ? textSizeClasses[textSize] : variant !== 'plain' && 'text-sm',
      {
        'inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-transparent p-2 font-medium disabled:cursor-not-allowed disabled:opacity-50': variant !== 'plain',
        'bg-gray-200 text-gray-900 hover:border-gray-500 hover:bg-white': !variant,
        'bg-indigo-500 text-indigo-50 hover:brightness-110': variant === 'primary',
        'bg-transparent text-gray-500 hover:bg-gray-50 hover:text-red-600': variant === 'quiet' && !armed,
        'bg-red-600 text-white': variant === 'quiet' && armed,
      },
    ]"
  >
    <!-- 顯示使用端放入的文字、圖示或其他按鈕內容。 -->
    <slot />
  </button>
</template>

