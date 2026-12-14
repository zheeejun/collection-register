<script setup lang="ts">
import { computed } from 'vue'
import { UTILITY_ICONS } from './utility-icons'

const props = withDefaults(defineProps<{
  name?: keyof typeof UTILITY_ICONS
  svg?: string
  size?: number | string
  label?: string
}>(), { size: 20 })

const customSvg = computed(() => props.svg?.trim())
const isFavicon = computed(() => !customSvg.value && props.name === 'favicon')
const iconMarkup = computed(() => props.name ? UTILITY_ICONS[props.name]?.default : undefined)
const imageHref = computed(() => {
  // Keep the favicon's internal pattern IDs scoped to each image.
  const svg = customSvg.value || (isFavicon.value ? iconMarkup.value?.trim() : undefined)
  return svg ? `data:image/svg+xml,${encodeURIComponent(svg)}` : undefined
})
</script>

<template>
  <svg :width="size" :height="size" :viewBox="isFavicon ? '0 0 48 46' : '0 0 20 20'" :aria-hidden="label ? undefined : 'true'" :aria-label="label" :role="label ? 'img' : undefined" focusable="false">
    <image v-if="imageHref" :href="imageHref" :width="isFavicon ? 48 : 20" :height="isFavicon ? 46 : 20" />
    <g v-else-if="iconMarkup" v-html="iconMarkup" />
  </svg>
</template>
