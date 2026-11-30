<script setup lang="ts">
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    type?: string;
    modelModifiers?: Record<string, boolean>;
  }>(),
  {
    modelValue: "",
    type: "text",
    modelModifiers: () => ({}),
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();

const model = computed({
  get: () => props.modelValue,
  set: (value: string) =>
    emit("update:modelValue", props.modelModifiers.trim ? value.trim() : value),
});
</script>

<template>
  <input
    v-model="model"
    :type="type"
    class="min-h-10 w-full min-w-0 rounded-md border px-2 py-2 text-sm border-gray-300 hover:border-indigo-400 bg-white placeholder:text-gray-400 disabled:cursor-not-allowed disabled:opacity-50"
    :class="model === '' ? 'text-gray-400' : 'text-gray-600'"
  />
</template>
