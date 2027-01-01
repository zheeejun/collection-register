<script setup lang="ts">
import { useAttrs } from 'vue'

defineOptions({ inheritAttrs: false })

type RadioValue = string | number | boolean

const props = defineProps<{
  modelValue?: RadioValue | null
  value: RadioValue
  label?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: RadioValue]
  change: [event: Event]
}>()

const attrs = useAttrs()

function inputAttrs() {
  return Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'class' && key !== 'style'))
}

function change(event: Event) {
  emit('update:modelValue', props.value)
  emit('change', event)
}
</script>

<template>
  <label
    class="li-radio-button inline-flex cursor-pointer items-center gap-2 text-xs has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50"
    :class="$attrs.class"
    :style="$attrs.style"
  >
    <input
      v-bind="inputAttrs()"
      type="radio"
      class="m-0 size-4 shrink-0 accent-indigo-500"
      :value="value"
      :checked="modelValue === value"
      @change="change"
    >
    <slot>{{ label }}</slot>
  </label>
</template>
