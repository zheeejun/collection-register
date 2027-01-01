<script setup lang="ts">
import { useAttrs } from 'vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  modelValue?: boolean
  label?: string
}>(), {
  modelValue: false,
  label: '',
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  change: [event: Event]
}>()

const attrs = useAttrs()

function inputAttrs() {
  return Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'class' && key !== 'style'))
}

function change(event: Event) {
  const input = event.currentTarget as HTMLInputElement
  emit('update:modelValue', input.checked)
  emit('change', event)
  input.checked = props.modelValue
}
</script>

<template>
  <label
    class="li-toggle inline-flex cursor-pointer items-center gap-2 text-xs has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50"
    :class="$attrs.class"
    :style="$attrs.style"
  >
    <input
      v-bind="inputAttrs()"
      type="checkbox"
      role="switch"
      class="peer sr-only"
      :checked="modelValue"
      @change="change"
    >
    <span
      aria-hidden="true"
      class="relative h-5 w-9 shrink-0 rounded-full bg-gray-500 motion-safe:transition-colors
        after:absolute after:start-0.5 after:top-0.5 after:size-4 after:rounded-full after:bg-white
        after:content-[''] motion-safe:after:transition-transform
        peer-checked:bg-indigo-600 peer-checked:after:translate-x-4
        rtl:peer-checked:after:-translate-x-4
        peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-indigo-600
        forced-colors:border forced-colors:border-[ButtonText] forced-colors:after:bg-[ButtonText]"
    />
    <slot>{{ label }}</slot>
  </label>
</template>
