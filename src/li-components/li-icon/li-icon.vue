<script setup lang="ts">
import chevronDown from '../../assets/icons/ChevronDownIcon.svg?no-inline'
import copy from '../../assets/icons/CopyIcon.svg?no-inline'
import dragHandle from '../../assets/icons/DragHandleIcon.svg?no-inline'
import trash from '../../assets/icons/TrashIcon.svg?no-inline'
import favicon from '../../assets/icons/favicon.svg?no-inline'
import home from '../../assets/icons/home.svg?no-inline'

const icons = {
  'chevron-down': `${chevronDown}#ChevronDownIcon`,
  copy: `${copy}#CopyIcon`,
  'drag-handle': `${dragHandle}#DragHandleIcon`,
  trash: `${trash}#TrashIcon`,
  home: `${home}#HomeIcon`,
  favicon,
} as const

withDefaults(defineProps<{ name: keyof typeof icons, size?: number | string, label?: string }>(), { size: 20 })
</script>

<template>
  <svg :width="size" :height="size" :viewBox="name === 'favicon' ? '0 0 48 46' : '0 0 20 20'" :aria-hidden="label ? undefined : 'true'" :aria-label="label" :role="label ? 'img' : undefined" focusable="false">
    <image v-if="name === 'favicon'" :href="icons.favicon" width="48" height="46" />
    <use v-else :href="icons[name]" />
  </svg>
</template>
